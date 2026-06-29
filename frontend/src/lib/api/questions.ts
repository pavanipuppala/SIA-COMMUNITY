import { fetchApi } from '../api';
import { Question } from '@/components/questions/QuestionCard';

export interface QuestionsQueryParams {
  skip?: number;
  limit?: number;
  board_id?: string;
  category?: string;
  difficulty?: string;
  q?: string;
}

export const questionsAPI = {
  getQuestions: async (params: QuestionsQueryParams = {}): Promise<Question[]> => {
    const urlParams = new URLSearchParams();
    if (params.skip !== undefined) urlParams.set('skip', params.skip.toString());
    if (params.limit !== undefined) urlParams.set('limit', params.limit.toString());
    if (params.board_id) urlParams.set('board_id', params.board_id);
    if (params.category && params.category !== 'All') urlParams.set('category', params.category);
    if (params.difficulty && params.difficulty !== 'All') urlParams.set('difficulty', params.difficulty);
    if (params.q) urlParams.set('q', params.q);

    const queryString = urlParams.toString();
    const endpoint = `/questions${queryString ? `?${queryString}` : ''}`;
    return fetchApi(endpoint);
  },

  getQuestion: async (id: string): Promise<Question> => {
    return fetchApi(`/questions/${id}`);
  },

  createQuestion: async (data: Partial<Question>): Promise<Question> => {
    return fetchApi('/questions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateQuestion: async (id: string, data: Partial<Question>): Promise<Question> => {
    return fetchApi(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteQuestion: async (id: string): Promise<{ message: string }> => {
    return fetchApi(`/questions/${id}`, {
      method: 'DELETE',
    });
  },
};
