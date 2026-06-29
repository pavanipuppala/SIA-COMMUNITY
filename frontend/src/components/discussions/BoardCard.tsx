import Link from "next/link";
import { Users, MessageSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function BoardCard({ board }: { board: any }) {
  return (
    <div className="flex flex-col p-5 border rounded-xl bg-card text-card-foreground shadow-sm hover:shadow-md transition-all h-full">
      <div className="flex items-start justify-between mb-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-xl font-bold leading-none tracking-tight">
            {board.name}
          </h3>
          <div className="flex gap-2 mt-1">
            <Badge variant="secondary" className="text-[10px] uppercase font-semibold">
              {board.category}
            </Badge>
            <Badge variant="outline" className="text-[10px] uppercase font-semibold">
              {board.difficulty}
            </Badge>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground flex-1 mb-4">
        {board.description}
      </p>
      <div className="flex flex-col gap-4 mt-auto">
        <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{board.member_count.toLocaleString()} members</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4" />
            <span>{board.discussion_count.toLocaleString()} posts</span>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-4 border-t">
          <Button variant="outline" className="flex-1" size="sm">
            Join Board
          </Button>
          <Link href={`/discussions/${board.id}`} className="flex-1">
            <Button className="w-full" size="sm">
              Open <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
