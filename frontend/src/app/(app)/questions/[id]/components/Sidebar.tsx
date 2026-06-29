"use client";

import { useQuestionStore } from '@/store/questionStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, ThumbsUp, MessageSquare, Tag, Globe, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface SidebarProps {
  category: string;
  difficulty: string;
  tags: string[];
  views: number;
  votes: number;
  answersCount: number;
}

export function Sidebar({
  category,
  difficulty,
  tags,
  views,
  votes,
  answersCount,
}: SidebarProps) {
  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full lg:w-80 shrink-0">
      {/* Stats Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Question Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="flex justify-between items-center py-1 border-b">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5" />
              Views
            </span>
            <span className="font-semibold">{views.toLocaleString()}</span>
          </div>

          <div className="flex justify-between items-center py-1 border-b">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <ThumbsUp className="h-3.5 w-3.5" />
              Votes
            </span>
            <span className="font-semibold">{votes}</span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              Answers
            </span>
            <span className="font-semibold">{answersCount}</span>
          </div>
        </CardContent>
      </Card>

      {/* Details Meta */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Classification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase text-muted-foreground font-medium">Category</span>
            <Badge variant="secondary" className="w-fit">
              {category}
            </Badge>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase text-muted-foreground font-medium">Difficulty</span>
            <Badge variant="outline" className="w-fit capitalize">
              {difficulty}
            </Badge>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase text-muted-foreground font-medium">Tags</span>
              <div className="flex flex-wrap gap-1">
                {tags.map((t) => (
                  <Badge key={t} variant="outline" className="text-[10px]">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Share Box */}
      <Button onClick={handleShare} variant="outline" className="w-full gap-2 text-xs">
        <Share2 className="h-4 w-4" />
        Share Link
      </Button>
    </div>
  );
}
