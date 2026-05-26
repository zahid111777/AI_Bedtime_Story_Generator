"use client";
import { getThemeEmoji } from "@/lib/utils";

const THEMES = [
  { value: "adventure", label: "Adventure", emoji: "🏔️" },
  { value: "fantasy", label: "Fantasy", emoji: "🧙" },
  { value: "animals", label: "Animals", emoji: "🦁" },
  { value: "friendship", label: "Friendship", emoji: "🤝" },
  { value: "space", label: "Space", emoji: "🚀" },
  { value: "underwater", label: "Underwater", emoji: "🌊" },
  { value: "magic", label: "Magic", emoji: "✨" },
  { value: "humor", label: "Humor", emoji: "😄" },
];

interface Props {
  selected: string;
  onSelect: (theme: string) => void;
}

export default function ThemeSelector({ selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {THEMES.map((theme) => (
        <button
          key={theme.value}
          type="button"
          onClick={() => onSelect(theme.value)}
          className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
            selected === theme.value
              ? "border-violet-500 bg-violet-50 shadow-md"
              : "border-gray-200 hover:border-violet-300 hover:bg-violet-50/50"
          }`}
        >
          <span className="text-3xl">{theme.emoji}</span>
          <span className="text-sm font-medium text-gray-700">{theme.label}</span>
        </button>
      ))}
    </div>
  );
}
