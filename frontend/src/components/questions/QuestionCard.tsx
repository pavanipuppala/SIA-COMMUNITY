"use client";

import Link from "next/link";
import { Eye, ThumbsUp, MessageSquare, Calendar, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

// ─── Types ──────────────────────────────────────────────────────────────────

/**
 * Matches the backend QuestionRead schema (app/schemas/question.py).
 * `answer_count` is an optional extra returned by some aggregated endpoints.
 */
export interface Question {
  id: string;
  title: string;
  content: string;
  tags?: string | null;
  category?: string | null;
  difficulty?: string | null;
  /** e.g. "published" | "closed" | "draft" | "resolved" */
  status: string;
  author_id: string;
  board_id?: string | null;
  view_count: number;
  vote_count: number;
  created_at: string;
  updated_at: string;
  // Optional extra returned by some endpoints
  answer_count?: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 border-emerald-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  hard: "bg-red-100 text-red-700 border-red-200",
  beginner: "bg-emerald-100 text-emerald-700 border-emerald-200",
  intermediate: "bg-amber-100 text-amber-700 border-amber-200",
  advanced: "bg-red-100 text-red-700 border-red-200",
};

const STATUS_CONFIG: Record<
  string,
  { label: string; className: string }
> = {
  closed: {
    label: "Closed",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
  draft: {
    label: "Draft",
    className: "bg-yellow-100 text-yellow-700 border-yellow-200",
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getDifficultyClass(difficulty?: string | null): string {
  if (!difficulty) return "bg-muted text-muted-foreground";
  return (
    DIFFICULTY_COLOR[difficulty.toLowerCase()] ??
    "bg-muted text-muted-foreground"
  );
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

/**
 * Strips common markdown syntax to produce a plain-text preview.
 * Handles headings, bold, italic, code, blockquotes, links, images, and URLs.
 */
function preview(content: string | null | undefined, maxLen = 180): string {
  if (!content) return "";
  const plain = content
    // Remove images: ![alt](url)
    .replace(/!\[.*?\]\(.*?\)/g, "")
    // Remove links but keep label: [label](url)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Remove heading markers, bold/italic, code, blockquotes, horizontal rules
    .replace(/[#*`_~>-]{1,6}\s?/g, "")
    // Collapse multiple whitespace / newlines
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > maxLen ? plain.slice(0, maxLen) + "…" : plain;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function QuestionCard({ question }: { question: Question }) {
  const tags = question.tags
    ? question.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const answerCount = question.answer_count ?? 0;

  // Only show a status badge for non-default (non-published) statuses
  const statusCfg =
    question.status && question.status !== "published"
      ? STATUS_CONFIG[question.status.toLowerCase()] ?? {
          label: question.status,
          className: "bg-muted text-muted-foreground border",
        }
      : null;

  return (
    <Link
      href={`/questions/${question.id}`}
      className="group block"
      aria-label={`View question: ${question.title}`}
    >
      <Card className="transition-all duration-200 hover:shadow-md hover:border-primary/40 group-hover:bg-muted/20">
        <CardHeader className="pb-2 flex flex-row items-start gap-4">
          {/* ── Stats column (desktop) ── */}
          <div className="hidden sm:flex flex-col items-center gap-2 min-w-[52px] shrink-0 pt-1">
            <div className="flex flex-col items-center rounded-md bg-muted/60 border px-2 py-1.5 w-full text-center">
              <span className="font-bold text-base leading-none">
                {question.vote_count}
              </span>
              <span className="text-[10px] uppercase text-muted-foreground mt-0.5 font-medium">
                votes
              </span>
            </div>
            <div
              className={`flex flex-col items-center rounded-md border px-2 py-1.5 w-full text-center ${
                answerCount > 0
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-muted/60"
              }`}
            >
              <span className="font-bold text-base leading-none">
                {answerCount}
              </span>
              <span className="text-[10px] uppercase mt-0.5 font-medium">
                answers
              </span>
            </div>
          </div>

          {/* ── Title + badges ── */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-semibold leading-snug tracking-tight line-clamp-2 group-hover:text-primary transition-colors flex-1">
                {question.title}
              </h3>
              {/* Status badge — only shown for non-published questions */}
              {statusCfg && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide shrink-0 ${statusCfg.className}`}
                >
                  <Lock className="h-2.5 w-2.5" />
                  {statusCfg.label}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2">
              {/* Difficulty badge */}
              {question.difficulty && (
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getDifficultyClass(
                    question.difficulty
                  )}`}
                >
                  {question.difficulty}
                </span>
              )}
              {/* Category badge */}
              {question.category && (
                <Badge variant="secondary" className="text-[10px]">
                  {question.category}
                </Badge>
              )}
              {/* Tag badges — max 3 shown */}
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline" className="text-[10px]">
                  {tag}
                </Badge>
              ))}
              {tags.length > 3 && (
                <Badge variant="outline" className="text-[10px]">
                  +{tags.length - 3}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        {/* ── Content preview ── */}
        <CardContent className="pb-2">
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {preview(question.content)}
          </p>
        </CardContent>

        <CardFooter className="pt-2 border-t flex flex-wrap items-center justify-between gap-2">
          {/* ── Mobile vote/answer row ── */}
          <div className="flex sm:hidden items-center gap-3 text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5" />
              {question.vote_count} votes
            </span>
            <span
              className={`flex items-center gap-1 ${
                answerCount > 0 ? "text-emerald-600 font-semibold" : ""
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {answerCount} answers
            </span>
          </div>

          {/* ── View count + date ── */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground ml-auto">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {question.view_count.toLocaleString()} views
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(question.created_at)}
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}

export default QuestionCard;
