"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";

const AVATARS = ["🦊", "🐼", "🦄", "🐸", "🐶", "🐱", "🐰", "🦋", "🐻", "🦁"];

interface Props {
  initialData?: {
    id?: number;
    child_name?: string;
    age?: number;
    avatar_emoji?: string;
    favorite_characters?: string[];
    favorite_settings?: string[];
    favorite_themes?: string[];
    disliked_elements?: string[];
  };
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ChildProfileForm({ initialData, onSuccess, onCancel }: Props) {
  const [name, setName] = useState(initialData?.child_name || "");
  const [age, setAge] = useState(initialData?.age || 5);
  const [avatar, setAvatar] = useState(initialData?.avatar_emoji || "🦊");
  const [characters, setCharacters] = useState(initialData?.favorite_characters?.join(", ") || "");
  const [settings, setSettings] = useState(initialData?.favorite_settings?.join(", ") || "");
  const [themes, setThemes] = useState(initialData?.favorite_themes?.join(", ") || "");
  const [disliked, setDisliked] = useState(initialData?.disliked_elements?.join(", ") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const data = {
      child_name: name,
      age,
      avatar_emoji: avatar,
      favorite_characters: characters.split(",").map((s) => s.trim()).filter(Boolean),
      favorite_settings: settings.split(",").map((s) => s.trim()).filter(Boolean),
      favorite_themes: themes.split(",").map((s) => s.trim()).filter(Boolean),
      disliked_elements: disliked.split(",").map((s) => s.trim()).filter(Boolean),
    };

    try {
      if (initialData?.id) {
        await api.put(`/children/${initialData.id}`, data);
      } else {
        await api.post("/children", data);
      }
      onSuccess();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div>
        <Label>Child&apos;s Name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Enter name" />
      </div>

      <div>
        <Label>Age (2-12)</Label>
        <Input type="number" min={2} max={12} value={age} onChange={(e) => setAge(parseInt(e.target.value))} required />
      </div>

      <div>
        <Label>Avatar</Label>
        <div className="flex gap-2 flex-wrap mt-1">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAvatar(a)}
              className={`text-2xl p-2 rounded-xl transition-all ${avatar === a ? "bg-violet-100 ring-2 ring-violet-500" : "hover:bg-gray-100"}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label>Favorite Characters (comma separated)</Label>
        <Input value={characters} onChange={(e) => setCharacters(e.target.value)} placeholder="dragons, unicorns, robots" />
      </div>

      <div>
        <Label>Favorite Settings (comma separated)</Label>
        <Input value={settings} onChange={(e) => setSettings(e.target.value)} placeholder="forest, space, underwater" />
      </div>

      <div>
        <Label>Favorite Themes (comma separated)</Label>
        <Input value={themes} onChange={(e) => setThemes(e.target.value)} placeholder="adventure, friendship, magic" />
      </div>

      <div>
        <Label>Disliked Elements (comma separated)</Label>
        <Input value={disliked} onChange={(e) => setDisliked(e.target.value)} placeholder="scary monsters, violence" />
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl">
          {loading ? "Saving..." : initialData?.id ? "Update" : "Create"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
