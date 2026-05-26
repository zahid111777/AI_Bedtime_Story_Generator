"use client";
import { useState, useCallback } from "react";
import api from "@/lib/api";

export interface StoryPage {
  page_number: number;
  text: string;
  scene_description: string;
}

export interface Story {
  id: number;
  user_id: number;
  child_profile_id: number | null;
  title: string;
  theme: string;
  moral_lesson: string;
  age_group: string;
  full_text: string;
  pages: StoryPage[];
  word_count: number;
  estimated_read_time_minutes: number;
  characters_used: string[];
  is_favorite: boolean;
  llm_provider_used: string | null;
  child_name?: string;
  created_at: string;
}

export interface StoryListItem {
  id: number;
  title: string;
  theme: string;
  moral_lesson: string;
  age_group: string;
  word_count: number;
  estimated_read_time_minutes: number;
  is_favorite: boolean;
  child_profile_id: number | null;
  child_name: string | null;
  llm_provider_used: string | null;
  created_at: string;
}

export interface ChildProfile {
  id: number;
  user_id: number;
  child_name: string;
  age: number;
  avatar_emoji: string;
  favorite_characters: string[];
  favorite_settings: string[];
  favorite_themes: string[];
  disliked_elements: string[];
  stories_count: number;
  created_at: string;
  updated_at: string;
}

export function useStories() {
  const [stories, setStories] = useState<StoryListItem[]>([]);
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchStories = useCallback(async (params?: Record<string, string>) => {
    setLoading(true);
    try {
      const res = await api.get("/stories", { params });
      setStories(res.data);
    } catch (err) {
      console.error("Failed to fetch stories:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchChildren = useCallback(async () => {
    try {
      const res = await api.get("/children");
      setChildren(res.data);
    } catch (err) {
      console.error("Failed to fetch children:", err);
    }
  }, []);

  const generateStory = useCallback(
    async (data: {
      child_profile_id: number;
      theme: string;
      moral_lesson: string;
      characters?: string[];
      length?: string;
      surprise_me?: boolean;
    }): Promise<Story> => {
      setGenerating(true);
      try {
        const res = await api.post("/stories/generate", data);
        return res.data;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const getStory = useCallback(async (id: number): Promise<Story> => {
    const res = await api.get(`/stories/${id}`);
    return res.data;
  }, []);

  const toggleFavorite = useCallback(async (id: number) => {
    const res = await api.put(`/stories/${id}/favorite`);
    return res.data;
  }, []);

  const deleteStory = useCallback(async (id: number) => {
    await api.delete(`/stories/${id}`);
  }, []);

  const exportPDF = useCallback(async (id: number) => {
    const res = await api.get(`/export/${id}/pdf`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `story-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }, []);

  return {
    stories,
    children,
    loading,
    generating,
    fetchStories,
    fetchChildren,
    generateStory,
    getStory,
    toggleFavorite,
    deleteStory,
    exportPDF,
  };
}
