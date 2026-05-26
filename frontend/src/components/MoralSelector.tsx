"use client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const MORALS = [
  "The importance of honesty",
  "Being kind to others",
  "Having courage in difficult times",
  "The joy of sharing",
  "Never giving up (perseverance)",
  "Being grateful for what you have",
  "Understanding others' feelings (empathy)",
  "Taking responsibility for your actions",
  "The power of creativity",
  "Being different is OK",
];

interface Props {
  selected: string;
  onSelect: (moral: string) => void;
}

export default function MoralSelector({ selected, onSelect }: Props) {
  return (
    <Select value={selected} onValueChange={onSelect}>
      <SelectTrigger className="rounded-xl">
        <SelectValue placeholder="Choose a moral lesson" />
      </SelectTrigger>
      <SelectContent>
        {MORALS.map((moral) => (
          <SelectItem key={moral} value={moral}>
            {moral}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
