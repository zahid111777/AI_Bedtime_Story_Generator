import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getThemeGradient(theme: string): string {
  const gradients: Record<string, string> = {
    adventure: "from-amber-500 to-red-500",
    fantasy: "from-violet-600 to-pink-500",
    animals: "from-emerald-500 to-lime-500",
    friendship: "from-pink-500 to-rose-500",
    space: "from-slate-800 to-blue-500",
    underwater: "from-cyan-500 to-blue-600",
    magic: "from-purple-500 to-indigo-500",
    mystery: "from-indigo-600 to-purple-600",
    humor: "from-orange-500 to-yellow-500",
  };
  return gradients[theme] || "from-violet-600 to-pink-500";
}

export function getThemeEmoji(theme: string): string {
  const emojis: Record<string, string> = {
    adventure: "🏔️",
    fantasy: "🧙",
    animals: "🦁",
    friendship: "🤝",
    space: "🚀",
    underwater: "🌊",
    magic: "✨",
    mystery: "🔮",
    humor: "😄",
  };
  return emojis[theme] || "📖";
}
