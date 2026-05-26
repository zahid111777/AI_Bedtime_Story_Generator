"use client";
import { useReadAloud } from "@/hooks/useReadAloud";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, Volume2 } from "lucide-react";

interface Props {
  text: string;
}

export default function ReadAloudControls({ text }: Props) {
  const { isPlaying, isPaused, rate, setRate, voices, selectedVoice, setSelectedVoice, supported, play, pause, stop } =
    useReadAloud();

  if (!supported) {
    return (
      <div className="text-center text-sm text-gray-400 py-2">
        Read-aloud not supported in this browser
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-violet-100 p-4 z-50">
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Volume2 size={18} className="text-violet-500" />
          <span className="text-sm text-gray-500 hidden sm:inline">Read Aloud</span>
        </div>

        <div className="flex items-center gap-2">
          {isPlaying ? (
            <Button onClick={pause} size="sm" variant="ghost" className="rounded-full">
              <Pause size={20} />
            </Button>
          ) : (
            <Button onClick={() => play(text)} size="sm" className="bg-violet-600 hover:bg-violet-700 text-white rounded-full px-6">
              <Play size={20} className="mr-1" /> {isPaused ? "Resume" : "Play"}
            </Button>
          )}
          {(isPlaying || isPaused) && (
            <Button onClick={stop} size="sm" variant="ghost" className="rounded-full">
              <Square size={18} />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Speed */}
          <div className="flex items-center gap-1">
            {[0.75, 1, 1.25, 1.5].map((r) => (
              <button
                key={r}
                onClick={() => setRate(r)}
                className={`text-xs px-2 py-1 rounded-lg ${
                  rate === r ? "bg-violet-100 text-violet-700 font-bold" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {r}x
              </button>
            ))}
          </div>

          {/* Voice selector */}
          {voices.length > 1 && (
            <select
              value={selectedVoice?.name || ""}
              onChange={(e) => {
                const v = voices.find((voice) => voice.name === e.target.value);
                if (v) setSelectedVoice(v);
              }}
              className="text-xs border rounded-lg px-2 py-1 max-w-[120px] hidden sm:block"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name.split(" ").slice(0, 2).join(" ")}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </div>
  );
}
