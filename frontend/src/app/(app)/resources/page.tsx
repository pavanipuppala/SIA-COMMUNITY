"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { Loader2, FileText, File, MonitorPlay, Code, Link as LinkIcon, Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function ResourcesPage() {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadResources() {
      try {
        const data = await fetchApi("/resources");
        setResources(data);
      } catch (err) {
        console.error("Failed to load resources:", err);
      } finally {
        setLoading(false);
      }
    }
    loadResources();
  }, []);

  const filteredResources = resources.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) || 
    (r.description && r.description.toLowerCase().includes(search.toLowerCase()))
  );

  const getIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="w-8 h-8 text-red-500" />;
      case 'lecture_notes': return <File className="w-8 h-8 text-blue-500" />;
      case 'slides': return <MonitorPlay className="w-8 h-8 text-orange-500" />;
      case 'github_link': return <Code className="w-8 h-8 text-primary" />;
      default: return <LinkIcon className="w-8 h-8 text-muted-foreground" />;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resource Library</h1>
          <p className="text-muted-foreground mt-1">Access PDFs, lecture notes, slides, and code repositories.</p>
        </div>
        <Button>Upload Resource</Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Search resources by title or description..." 
          className="pl-10 h-12 bg-card"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map(resource => (
            <div key={resource.id} className="bg-card border rounded-xl p-6 flex flex-col gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="bg-muted rounded-lg p-3">
                  {getIcon(resource.type)}
                </div>
                <Badge variant="outline" className="capitalize">{resource.type.replace('_', ' ')}</Badge>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg line-clamp-1">{resource.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                  {resource.description || "No description provided."}
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t mt-2">
                <span className="text-xs text-muted-foreground">{resource.downloads_or_views} views/downloads</span>
                <Button variant="secondary" size="sm" onClick={() => window.open(resource.url, '_blank')}>
                  <Download className="w-4 h-4 mr-2" /> Open
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 border rounded-xl border-dashed">
          <h3 className="text-lg font-semibold">No resources found</h3>
          <p className="text-muted-foreground text-sm">Try adjusting your search terms or upload a new resource.</p>
        </div>
      )}
    </div>
  );
}
