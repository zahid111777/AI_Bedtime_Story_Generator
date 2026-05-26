export interface TTSOptions {
  rate?: number;
  voice?: SpeechSynthesisVoice | null;
  onBoundary?: (charIndex: number, charLength: number) => void;
  onEnd?: () => void;
  onStart?: () => void;
}

export function isTTSSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (!isTTSSupported()) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
}

export function speak(text: string, options: TTSOptions = {}): SpeechSynthesisUtterance | null {
  if (!isTTSSupported()) return null;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = options.rate || 1;
  if (options.voice) utterance.voice = options.voice;
  utterance.lang = "en-US";

  if (options.onBoundary) {
    utterance.onboundary = (event) => {
      options.onBoundary?.(event.charIndex, event.charLength);
    };
  }
  if (options.onEnd) utterance.onend = options.onEnd;
  if (options.onStart) utterance.onstart = options.onStart;

  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopSpeaking(): void {
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeaking(): void {
  if (isTTSSupported()) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (isTTSSupported()) {
    window.speechSynthesis.resume();
  }
}
