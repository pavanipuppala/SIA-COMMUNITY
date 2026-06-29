"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import { Loader2, ArrowLeft, Clock, BookOpen, CheckCircle, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarkdownRenderer } from "@/components/shared/MarkdownRenderer";

export default function KnowledgeArticlePage({ params }: { params: Promise<{ articleSlug: string }> }) {
  const resolvedParams = use(params);
  const { articleSlug } = resolvedParams;
  const router = useRouter();
  
  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticle() {
      try {
        const data = await fetchApi(`/knowledge-base/${articleSlug}`);
        setArticle(data);
      } catch (err) {
        console.error("Failed to load article:", err);
      } finally {
        setLoading(false);
      }
    }
    loadArticle();
  }, [articleSlug]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Article not found</h2>
        <Button variant="outline" onClick={() => router.push("/knowledge-base")}>Return to Knowledge Base</Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 pb-20">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => router.push("/knowledge-base")} className="-ml-3 text-muted-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Knowledge Base
        </Button>
      </div>

      <header className="flex flex-col gap-6 border-b pb-8">
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{article.category || "General"}</Badge>
            {article.is_instructor_verified && (
              <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20">
                <CheckCircle className="w-3 h-3 mr-1" /> Instructor Verified
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon"><Bookmark className="w-4 h-4" /></Button>
            <Button variant="outline" size="icon"><Share2 className="w-4 h-4" /></Button>
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
          {article.title}
        </h1>

        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-xs">
              A
            </div>
            <span>By Author</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" /> {article.reading_time_minutes} min read
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" /> {article.difficulty || "Beginner"}
          </div>
          <div>
            Published {new Date(article.created_at).toLocaleDateString()}
          </div>
        </div>
      </header>

      <main className="max-w-none">
        <MarkdownRenderer content={article.content} />
      </main>

      {article.original_discussion_id && (
        <div className="mt-12 p-6 bg-muted/30 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="font-semibold">Curated from a community discussion</h4>
            <p className="text-sm text-muted-foreground">This article was promoted from an exceptional community Q&A.</p>
          </div>
          <Button variant="outline" onClick={() => router.push(`/questions/${article.original_discussion_id}`)}>
            View Original Discussion
          </Button>
        </div>
      )}
    </div>
  );
}
