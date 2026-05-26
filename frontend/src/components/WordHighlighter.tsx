"use client";

interface Props {
  text: string;
  currentCharIndex: number;
}

export default function WordHighlighter({ text, currentCharIndex }: Props) {
  if (currentCharIndex <= 0) {
    return <span className="font-serif text-gray-700 text-lg leading-relaxed">{text}</span>;
  }

  // Find sentence boundaries around current char index
  const before = text.slice(0, currentCharIndex);
  const sentenceStart = Math.max(before.lastIndexOf(". ") + 2, before.lastIndexOf("! ") + 2, before.lastIndexOf("? ") + 2, 0);
  
  const afterCurrent = text.slice(currentCharIndex);
  const nextPeriod = afterCurrent.search(/[.!?]\s/);
  const sentenceEnd = nextPeriod >= 0 ? currentCharIndex + nextPeriod + 1 : text.length;

  return (
    <span className="font-serif text-gray-700 text-lg leading-relaxed">
      {text.slice(0, sentenceStart)}
      <span className="bg-amber-100 text-amber-900 rounded px-0.5">
        {text.slice(sentenceStart, sentenceEnd)}
      </span>
      {text.slice(sentenceEnd)}
    </span>
  );
}
