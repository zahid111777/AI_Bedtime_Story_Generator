"use client";
import { Suspense } from "react";
import StoryForm from "@/components/StoryForm";

export default function GeneratePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Create a Story</h1>
        <p className="text-gray-500 mt-1">Craft a personalized bedtime story in just a few steps</p>
      </div>
      <Suspense fallback={<div className="animate-pulse">Loading...</div>}>
        <StoryForm />
      </Suspense>
    </div>
  );
}
