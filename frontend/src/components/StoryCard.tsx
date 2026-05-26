"use client";
import { StoryListItem } from "@/hooks/useStories";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Clock } from "lucide-react";
import Link from "next/link";
import { getThemeGradient, getThemeEmoji, formatDate } from "@/lib/utils";

interface Props {
  story: StoryListItem;
}

export default function StoryCard({ story }: Props) {
  return (
    <Link href={`/dashboard/story/${story.id}`}>
      <Card className="overflow-hidden hover:shadow-xl transition-all rounded-2xl cursor-pointer group">
        {/* Theme gradient header */}
        <div className={`h-28 bg-gradient-to-br ${getThemeGradient(story.theme)} flex items-center justify-center relative`}>
          <span className="text-5xl group-hover:scale-110 transition-transform">{getThemeEmoji(story.theme)}</span>
          {story.is_favorite && (
            <div className="absolute top-2 right-2">
              <Star size={18} className="fill-amber-400 text-amber-400" />
            </div>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-gray-800 line-clamp-1 mb-1">{story.title}</h3>

          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            {story.child_name && <span>{story.child_name}</span>}
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock size={12} /> {story.estimated_read_time_minutes} min
            </span>
          </div>

          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="rounded-full text-xs">
              {story.theme}
            </Badge>
            <span className="text-xs text-gray-400">{formatDate(story.created_at)}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
