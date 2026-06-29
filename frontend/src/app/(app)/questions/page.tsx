"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { useQuestionStore } from "@/store/questionStore";
import { useQuestionFilters } from "./hooks/useQuestionFilters";
import { Plus, Search, MessageSquare, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionCard } from "@/components/questions/QuestionCard";
import { QuestionFilters } from "./components/QuestionFilters";
import { SortDropdown } from "./components/SortDropdown";
import { Pagination } from "./components/Pagination";
import { LoadingSkeleton } from "./components/LoadingSkeleton";

export default function QuestionsPage() {
  const { token } = useAuthStore();
  const {
    questions,
    loading,
    error,
    fetchQuestions,
    pagination,
  } = useQuestionStore();

  const { filters, handleSearchChange } = useQuestionFilters();
  const [searchInput, setSearchInput] = useState(filters.search);

  // Sync state search query to store filters with debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      handleSearchChange(searchInput);
    }, 450);

    return () => clearTimeout(handler);
  }, [searchInput, handleSearchChange]);

  // Sync internal search input if filters are reset
  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  // Initial load
  useEffect(() => {
    fetchQuestions(1);
  }, [fetchQuestions]);

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Community Questions</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Browse, filter, and search community discussions. Feel free to read and login when you wish to participate.
          </p>
        </div>

        <Link href={token ? "/questions/ask" : "/login"}>
          <Button className="shrink-0 gap-1.5 shadow-sm">
            <Plus className="h-4 w-4" />
            Ask Question
          </Button>
        </Link>
      </div>

      {/* Search Bar & Sort Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9 h-10 w-full"
            placeholder="Search questions by title or description..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <SortDropdown />
      </div>

      {/* Filters Box */}
      <QuestionFilters />

      {/* Main List */}
      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton />
      ) : questions.length > 0 ? (
        <div className="flex flex-col gap-4">
          <div className="space-y-4">
            {questions.map((question) => (
              <QuestionCard key={question.id} question={question} />
            ))}
          </div>
          <Pagination />
        </div>
      ) : (
        <div className="border border-dashed rounded-xl p-16 text-center bg-card shadow-sm flex flex-col items-center justify-center gap-3">
          <MessageSquare className="h-10 w-10 text-muted-foreground/50" />
          <h2 className="text-xl font-semibold">No Questions Found</h2>
          <p className="text-muted-foreground max-w-sm text-sm">
            We couldn&apos;t find any questions matching your active filters. Try clearing some filters or ask a new question!
          </p>
          <div className="mt-2 flex gap-3">
            <Link href={token ? "/questions/ask" : "/login"}>
              <Button size="sm">Ask a Question</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
