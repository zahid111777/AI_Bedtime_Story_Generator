"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import { isTTSSupported, speak, stopSpeaking, pauseSpeaking, resumeSpeaking, getVoices } from "@/lib/tts";

export function useReadAloud() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [supported, setSupported] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported(isTTSSupported());
    if (isTTSSupported()) {
      const loadVoices = () => {
        const v = getVoices();
        setVoices(v);
        if (v.length > 0 && !selectedVoice) {
          const preferred = v.find((voice) =>
            voice.name.toLowerCase().includes("female") ||
            voice.name.toLowerCase().includes("samantha") ||
            voice.name.toLowerCase().includes("zira")
          );
          setSelectedVoice(preferred || v[0]);
        }
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [selectedVoice]);

  const play = useCallback(
    (text: string) => {
      if (!isTTSSupported()) return;

      if (isPaused) {
        resumeSpeaking();
        setIsPaused(false);
        setIsPlaying(true);
        return;
      }

      stopSpeaking();
      utteranceRef.current = speak(text, {
        rate,
        voice: selectedVoice,
        onBoundary: (charIndex) => {
          setCurrentCharIndex(charIndex);
        },
        onEnd: () => {
          setIsPlaying(false);
          setIsPaused(false);
          setCurrentCharIndex(0);
        },
        onStart: () => {
          setIsPlaying(true);
        },
      });
    },
    [rate, selectedVoice, isPaused]
  );

  const pause = useCallback(() => {
    pauseSpeaking();
    setIsPlaying(false);
    setIsPaused(true);
  }, []);

  const stop = useCallback(() => {
    stopSpeaking();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentCharIndex(0);
  }, []);

  return {
    isPlaying,
    isPaused,
    rate,
    setRate,
    currentCharIndex,
    voices,
    selectedVoice,
    setSelectedVoice,
    supported,
    play,
    pause,
    stop,
  };
}
