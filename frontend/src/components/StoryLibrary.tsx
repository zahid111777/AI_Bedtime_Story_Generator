"use client";
import { useState } from "react";
import { StoryListItem } from "@/hooks/useStories";
import StoryCard from "./StoryCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ChildProfile } from "@/hooks/useStories";

interface Props {
  stories: StoryListItem[];
  children: ChildProfile[];
}

export default function StoryLibrary({ stories, children }: Props) {
  const [filterTheme, setFilterTheme] = useState("all");
  const [filterChild, setFilterChild] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [search, setSearch] = useState("");

  let filtered = [...stories];

  if (filterTheme !== "all") {
    filtered = filtered.filter((s) => s.theme === filterTheme);
  }
  if (filterChild !== "all") {
    filtered = filtered.filter((s) => s.child_profile_id === parseInt(filterChild));
  }
  if (favoritesOnly) {
    filtered = filtered.filter((s) => s.is_favorite);
  }
  if (search) {
    filtered = filtered.filter((s) => s.title.toLowerCase().includes(search.toLowerCase()));
  }

  if (sortBy === "newest") {
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } else if (sortBy === "oldest") {
    filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  } else if (sortBy === "alphabetical") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Input
          placeholder="Search stories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-48 rounded-xl"
        />

        <Select value={filterTheme} onValueChange={setFilterTheme}>
          <SelectTrigger className="w-36 rounded-xl">
            <SelectValue placeholder="Theme" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Themes</SelectItem>
            {["adventure", "fantasy", "animals", "friendship", "space", "underwater", "magic", "humor"].map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {children.length > 0 && (
          <Select value={filterChild} onValueChange={setFilterChild}>
            <SelectTrigger className="w-36 rounded-xl">
              <SelectValue placeholder="Child" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Children</SelectItem>
              {children.map((c) => (
                <SelectItem key={c.id} value={c.id.toString()}>{c.child_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-36 rounded-xl">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="alphabetical">A-Z</SelectItem>
          </SelectContent>
        </Select>

        <button
          onClick={() => setFavoritesOnly(!favoritesOnly)}
          className={`px-3 py-2 rounded-xl text-sm border transition-colors ${
            favoritesOnly
              ? "bg-amber-100 border-amber-300 text-amber-700"
              : "border-gray-200 text-gray-500 hover:bg-gray-50"
          }`}
        >
          ⭐ Favorites
        </button>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-4xl mb-3">📚</p>
          <p>No stories found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </div>
  );
}
