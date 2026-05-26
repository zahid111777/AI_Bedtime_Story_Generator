"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStories, Story } from "@/hooks/useStories";
import StoryBook from "@/components/StoryBook";
import ReadAloudControls from "@/components/ReadAloudControls";
import { Button } from "@/components/ui/button";
import { Star, Download, RefreshCw, ArrowLeft } from "lucide-react";

export default function StoryReaderPage() {
  const params = useParams();
  const router = useRouter();
  const { getStory, toggleFavorite, exportPDF } = useStories();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStory = async () => {
      try {
        const id = parseInt(params.id as string);
        const data = await getStory(id);
        setStory(data);
      } catch {
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    loadStory();
  }, [params.id, getStory, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
      </div>
    );
  }

  if (!story) return null;

  const handleFavorite = async () => {
    const result = await toggleFavorite(story.id);
    setStory({ ...story, is_favorite: result.is_favorite });
  };

  const handleExport = async () => {
    try {
      await exportPDF(story.id);
    } catch {
      alert("PDF generation failed. You can still copy the story text.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-24">
      {/* Top toolbar */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => router.push("/dashboard")} className="rounded-xl">
          <ArrowLeft size={18} className="mr-1" /> Back
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleFavorite} className="rounded-xl">
            <Star size={18} className={story.is_favorite ? "fill-amber-400 text-amber-400" : "text-gray-400"} />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleExport} className="rounded-xl">
            <Download size={18} className="mr-1" /> PDF
          </Button>
          <Button variant="ghost" size="sm" onClick={() => router.push(`/dashboard/generate?child=${story.child_profile_id}`)} className="rounded-xl">
            <RefreshCw size={18} className="mr-1" /> New Story
          </Button>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold text-violet-700 mb-2">{story.title}</h1>
        <p className="text-gray-500 text-sm">
          {story.child_name && `For ${story.child_name} · `}
          {story.word_count} words · {story.estimated_read_time_minutes} min read
        </p>
      </div>

      {/* Story book */}
      <StoryBook
        pages={story.pages}
        title={story.title}
        childName={story.child_name}
        moralLesson={story.moral_lesson}
      />

      {/* Read aloud controls */}
      <ReadAloudControls text={story.full_text} />
    </div>
  );
}
