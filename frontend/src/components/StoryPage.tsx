"use client";
import { StoryPage as StoryPageType } from "@/hooks/useStories";

interface Props {
  page: StoryPageType;
  childName?: string;
}

export default function StoryPage({ page, childName }: Props) {
  const highlightName = (text: string) => {
    if (!childName) return text;
    const regex = new RegExp(`(${childName})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) =>
      part.toLowerCase() === childName.toLowerCase() ? (
        <span key={i} className="font-bold text-violet-600">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div className="max-w-2xl mx-auto">
      {page.scene_description && (
        <div className="mb-6 p-4 bg-violet-50 border border-violet-200 rounded-2xl">
          <p className="text-sm italic text-violet-600 text-center">~ {page.scene_description} ~</p>
        </div>
      )}

      <div className="prose prose-lg max-w-none">
        {page.text.split("\n\n").map((paragraph, i) => (
          <p key={i} className="font-serif text-gray-700 leading-relaxed text-lg mb-4">
            {highlightName(paragraph)}
          </p>
        ))}
      </div>
    </div>
  );
}
