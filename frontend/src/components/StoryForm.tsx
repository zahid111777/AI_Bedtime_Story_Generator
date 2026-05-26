"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import ThemeSelector from "./ThemeSelector";
import MoralSelector from "./MoralSelector";
import CharacterInput from "./CharacterInput";
import GeneratingAnimation from "./GeneratingAnimation";
import { useStories, ChildProfile } from "@/hooks/useStories";
import { Progress } from "@/components/ui/progress";

export default function StoryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { children, fetchChildren, generateStory, generating } = useStories();

  const [step, setStep] = useState(1);
  const [selectedChild, setSelectedChild] = useState<number | null>(null);
  const [theme, setTheme] = useState("adventure");
  const [moral, setMoral] = useState("The importance of honesty");
  const [characters, setCharacters] = useState<string[]>([]);
  const [length, setLength] = useState("medium");
  const [surpriseMe, setSurpriseMe] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  useEffect(() => {
    const childParam = searchParams.get("child");
    if (childParam) setSelectedChild(parseInt(childParam));
  }, [searchParams]);

  const handleGenerate = async () => {
    if (!selectedChild) return;
    setError("");
    try {
      const story = await generateStory({
        child_profile_id: selectedChild,
        theme,
        moral_lesson: moral,
        characters,
        length,
        surprise_me: surpriseMe,
      });
      router.push(`/dashboard/story/${story.id}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Generation failed. Check AI provider settings.";
      setError(message);
    }
  };

  if (generating) {
    return <GeneratingAnimation />;
  }

  const selectedChildData = children.find((c) => c.id === selectedChild);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Step {step} of 4</span>
          <span>{["Select Child", "Story Ingredients", "Settings", "Generate"][step - 1]}</span>
        </div>
        <Progress value={(step / 4) * 100} className="h-2 rounded-full" />
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>
      )}

      {/* Step 1: Select child */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-serif text-gray-800">Who is this story for?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {children.map((child) => (
              <button
                key={child.id}
                onClick={() => setSelectedChild(child.id)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  selectedChild === child.id
                    ? "border-violet-500 bg-violet-50"
                    : "border-gray-200 hover:border-violet-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{child.avatar_emoji}</span>
                  <div>
                    <p className="font-semibold text-gray-800">{child.child_name}</p>
                    <p className="text-sm text-gray-500">Age {child.age}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {children.length === 0 && (
            <p className="text-gray-400 text-center py-8">
              No child profiles yet. Create one from the dashboard first.
            </p>
          )}
          <div className="flex justify-end">
            <Button
              onClick={() => setStep(2)}
              disabled={!selectedChild}
              className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl"
            >
              Next →
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Story Ingredients */}
      {step === 2 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-serif text-gray-800">Story Ingredients</h2>

          <div>
            <Label className="text-gray-700 mb-2 block">Theme</Label>
            <ThemeSelector selected={theme} onSelect={setTheme} />
          </div>

          <div>
            <Label className="text-gray-700 mb-2 block">Moral Lesson</Label>
            <MoralSelector selected={moral} onSelect={setMoral} />
          </div>

          <div>
            <Label className="text-gray-700 mb-2 block">Characters / Elements</Label>
            <CharacterInput characters={characters} onChange={setCharacters} />
          </div>

          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(1)} className="rounded-xl">
              ← Back
            </Button>
            <Button onClick={() => setStep(3)} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl">
              Next →
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Settings */}
      {step === 3 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-serif text-gray-800">Story Settings</h2>

          <div>
            <Label className="text-gray-700 mb-2 block">Length</Label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "short", label: "Short", desc: "5 pages, ~5 min" },
                { value: "medium", label: "Medium", desc: "8 pages, ~8 min" },
                { value: "long", label: "Long", desc: "12 pages, ~12 min" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setLength(opt.value)}
                  className={`p-4 rounded-2xl border-2 text-center transition-all ${
                    length === opt.value
                      ? "border-violet-500 bg-violet-50"
                      : "border-gray-200 hover:border-violet-300"
                  }`}
                >
                  <p className="font-medium text-gray-800">{opt.label}</p>
                  <p className="text-xs text-gray-500 mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSurpriseMe(!surpriseMe)}
              className={`px-4 py-2 rounded-xl border-2 text-sm transition-all ${
                surpriseMe
                  ? "border-amber-400 bg-amber-50 text-amber-700"
                  : "border-gray-200 text-gray-500 hover:border-amber-300"
              }`}
            >
              🎲 Surprise Me! (AI picks theme & moral)
            </button>
          </div>

          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(2)} className="rounded-xl">
              ← Back
            </Button>
            <Button onClick={() => setStep(4)} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl">
              Next →
            </Button>
          </div>
        </div>
      )}

      {/* Step 4: Summary & Generate */}
      {step === 4 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-serif text-gray-800">Ready to Create!</h2>

          <div className="bg-violet-50 rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{selectedChildData?.avatar_emoji}</span>
              <span className="font-semibold text-gray-800">{selectedChildData?.child_name}</span>
              <span className="text-gray-500">Age {selectedChildData?.age}</span>
            </div>
            {!surpriseMe && (
              <>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Theme:</span> {theme}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Moral:</span> {moral}
                </p>
                {characters.length > 0 && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Characters:</span> {characters.join(", ")}
                  </p>
                )}
              </>
            )}
            {surpriseMe && (
              <p className="text-sm text-amber-600 font-medium">🎲 Surprise mode — AI will choose!</p>
            )}
            <p className="text-sm text-gray-600">
              <span className="font-medium">Length:</span> {length}
            </p>
          </div>

          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(3)} className="rounded-xl">
              ← Back
            </Button>
            <Button
              onClick={handleGenerate}
              className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-8"
              size="lg"
            >
              ✨ Create Story
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
