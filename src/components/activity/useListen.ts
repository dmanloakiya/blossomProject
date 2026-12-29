"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useOnline } from "@/lib/online";

// The browser's speech recognition. Chrome, Edge and Safari have it, under different names.
// TypeScript's own types don't include it yet, so only the parts used here are described.
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start(): void;
  abort(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionClass = new () => Recognition;

function recognitionClass(): RecognitionClass | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

// Listens for one word. Calls back with everything the browser thinks it heard, or an empty list.
// Browsers send the sound to a server to be recognised, so the microphone can't be used offline.
export function useListen() {
  const [listening, setListening] = useState(false);
  const [broken, setBroken] = useState(false);
  const online = useOnline();
  const current = useRef<Recognition>(null);

  const stop = useCallback(() => {
    const r = current.current;
    current.current = null;
    if (r) {
      r.onresult = r.onerror = r.onend = null;
      r.abort();
    }
    setListening(false);
  }, []);

  useEffect(() => stop, [stop]);

  const listen = useCallback(
    (onHeard: (alternatives: string[]) => void) => {
      stop();
      const Klass = recognitionClass();
      if (!Klass) {
        setBroken(true);
        return;
      }
      const r = new Klass();
      r.lang = "en-GB";
      r.interimResults = false;
      r.continuous = false;
      r.maxAlternatives = 5;
      let heard: string[] = [];
      r.onresult = (event) => {
        heard = Array.from(event.results).flatMap((result) => Array.from(result, (alt) => alt.transcript));
      };
      r.onerror = (event) => {
        // "no-speech" and "aborted" just mean nothing was said; anything else means the microphone can't be used.
        if (event.error !== "no-speech" && event.error !== "aborted") setBroken(true);
      };
      r.onend = () => {
        if (current.current !== r) return;
        current.current = null;
        setListening(false);
        onHeard(heard);
      };
      current.current = r;
      setListening(true);
      try {
        r.start();
      } catch {
        current.current = null;
        setListening(false);
        setBroken(true);
      }
    },
    [stop],
  );

  return { listening, unavailable: broken || !online, offline: !online, listen, stop };
}

const wordsIn = (text: string) => text.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);

// True if any of the things heard contains the word (or "cats" for "cat", or one of the extra words allowed).
export function heardWord(alternatives: string[], word: string, also: string[] = []): boolean {
  const ok = [word, ...also].map((w) => w.toLowerCase());
  const matches = (w: string) => ok.includes(w) || ok.includes(w.replace(/s$/, "")) || ok.includes(w.replace(/es$/, ""));
  return alternatives.some((alt) => wordsIn(alt).some(matches));
}
