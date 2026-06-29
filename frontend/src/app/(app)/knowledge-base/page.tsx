"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchApi } from "@/lib/api";
import { Loader2, BookOpen, Clock, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function KnowledgeBasePage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadArticles() {
      try {
        const data = await fetchApi("/knowledge-base");
        setArticles(data);
      } catch (err) {
        console.error("Failed to load knowledge base:", err);
      } finally {
        setLoading(false);
      }
    }
    loadArticles();
  }, []);

  const filteredArticles = articles.filter(a => 
    a.title.toLowerCase().includes(search.toLowerCase()) || 
    a.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-8">
      <div className="text-center py-10 bg-gradient-to-b from-primary/10 to-transparent rounded-2xl">
        <h1 className="text-4xl font-bold tracking-tight">Knowledge Base</h1>
        <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
          Explore instructor-verified articles, tutorials, and deep dives distilled from the best community discussions.
        </p>
        <div className="max-w-xl mx-auto mt-8 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search the knowledge base..." 
            className="pl-10 h-12 text-base rounded-xl"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map(article => (
            <Link key={article.id} href={`/knowledge-base/${article.slug}`}>
              <div className="flex flex-col h-full bg-card border rounded-xl overflow-hidden hover:shadow-md transition-all group">
                <div className="p-6 flex flex-col h-full gap-4">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                      {article.category || "General"}
                    </Badge>
                    {article.is_instructor_verified && (
                      <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20">Verified</Badge>
                    )}
                  </div>
                  <h3 className="font-bold text-xl group-hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-3 flex-1">
                    {article.content.replace(/#/g, '').substring(0, 150)}...
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mt-4 pt-4 border-t">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {article.reading_time_minutes} min read
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3" /> {article.difficulty || "Beginner"}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 border rounded-xl border-dashed">
          <h3 className="text-lg font-semibold">No articles found</h3>
          <p className="text-muted-foreground text-sm">Try adjusting your search terms.</p>
        </div>
      )}
    </div>
  );
}
