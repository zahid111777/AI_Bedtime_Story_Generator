"use client";
import { ChildProfile } from "@/hooks/useStories";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Props {
  child: ChildProfile;
  onEdit?: () => void;
}

export default function ChildProfileCard({ child, onEdit }: Props) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow rounded-2xl">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{child.avatar_emoji}</span>
          <div>
            <h3 className="font-semibold text-lg text-gray-800">{child.child_name}</h3>
            <p className="text-sm text-gray-500">Age {child.age}</p>
          </div>
        </div>
        {onEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit}>
            Edit
          </Button>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {child.favorite_themes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {child.favorite_themes.map((t) => (
              <span key={t} className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">
                {t}
              </span>
            ))}
          </div>
        )}
        <p className="text-sm text-gray-500">{child.stories_count} stories created</p>
      </div>

      <div className="mt-4 flex gap-2">
        <Link href={`/dashboard/generate?child=${child.id}`} className="flex-1">
          <Button className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-xl" size="sm">
            ✨ New Story
          </Button>
        </Link>
      </div>
    </Card>
  );
}
