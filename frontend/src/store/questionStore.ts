import { create } from 'zustand';
import { questionsAPI, QuestionsQueryParams } from '@/lib/api/questions';
import { Question } from '@/components/questions/QuestionCard';

export interface QuestionFilters {
  sort: 'newest' | 'votes' | 'views' | 'unanswered';
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'All';
  category: string;
  search: string;
}

interface QuestionStore {
  questions: Question[];
  loading: boolean;
  error: string | null;
  filters: QuestionFilters;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
  fetchQuestions: (page?: number) => Promise<void>;
  setFilters: (filters: Partial<QuestionFilters>) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

const initialFilters: QuestionFilters = {
  sort: 'newest',
  tags: [],
  difficulty: 'All',
  category: 'All',
  search: '',
};

export const useQuestionStore = create<QuestionStore>((set, get) => ({
  questions: [],
  loading: false,
  error: null,
  filters: initialFilters,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  },

  fetchQuestions: async (page?: number) => {
    set({ loading: true, error: null });
    const { filters, pagination } = get();
    const activePage = page ?? pagination.currentPage;
    const skip = (activePage - 1) * pagination.itemsPerPage;
    const limit = pagination.itemsPerPage;

    try {
      const queryParams: QuestionsQueryParams = {
        skip,
        limit,
        category: filters.category,
        difficulty: filters.difficulty,
        q: filters.search,
      };

      const data = await questionsAPI.getQuestions(queryParams);
      
      // Client-side sorting and filter enhancements for elements the backend doesn't native filter or sort
      let processed = [...data];

      // Filter by tags on client side if tags are selected
      if (filters.tags.length > 0) {
        processed = processed.filter(q => {
          const qTags = q.tags ? q.tags.split(',').map(t => t.trim().toLowerCase()) : [];
          return filters.tags.every(t => qTags.includes(t.toLowerCase()));
        });
      }

      // Filter unanswered if needed
      if (filters.sort === 'unanswered') {
        processed = processed.filter(q => (q.answer_count ?? 0) === 0);
      }

      // Sort
      if (filters.sort === 'newest') {
        processed.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      } else if (filters.sort === 'votes') {
        processed.sort((a, b) => b.vote_count - a.vote_count);
      } else if (filters.sort === 'views') {
        processed.sort((a, b) => b.view_count - a.view_count);
      }

      const totalItems = processed.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / pagination.itemsPerPage));

      // Slice for pagination since client-side processing changed the item index
      const startIdx = (activePage - 1) * pagination.itemsPerPage;
      const paginatedData = processed.slice(startIdx, startIdx + pagination.itemsPerPage);

      set({
        questions: paginatedData,
        pagination: {
          ...pagination,
          currentPage: activePage,
          totalPages,
          totalItems,
        },
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch questions', loading: false });
    }
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
      pagination: { ...state.pagination, currentPage: 1 }, // Reset to page 1 on filter change
    }));
    get().fetchQuestions(1);
  },

  setPage: (page) => {
    set((state) => ({
      pagination: { ...state.pagination, currentPage: page },
    }));
    get().fetchQuestions(page);
  },

  resetFilters: () => {
    set({
      filters: initialFilters,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      },
    });
    get().fetchQuestions(1);
  },
}));
