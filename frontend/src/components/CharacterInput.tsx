"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";

interface Props {
  characters: string[];
  onChange: (chars: string[]) => void;
}

export default function CharacterInput({ characters, onChange }: Props) {
  const [input, setInput] = useState("");

  const addCharacter = () => {
    const trimmed = input.trim();
    if (trimmed && !characters.includes(trimmed)) {
      onChange([...characters, trimmed]);
      setInput("");
    }
  };

  const removeCharacter = (char: string) => {
    onChange(characters.filter((c) => c !== char));
  };

  return (
    <div>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCharacter();
            }
          }}
          placeholder="Type a character and press Enter"
          className="rounded-xl"
        />
        <button
          type="button"
          onClick={addCharacter}
          className="px-4 py-2 bg-violet-100 text-violet-700 rounded-xl text-sm font-medium hover:bg-violet-200"
        >
          Add
        </button>
      </div>
      {characters.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {characters.map((char) => (
            <span
              key={char}
              className="flex items-center gap-1 bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-sm"
            >
              {char}
              <button type="button" onClick={() => removeCharacter(char)} className="hover:text-red-500">
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
