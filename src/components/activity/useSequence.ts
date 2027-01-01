"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AFTER_SILENCE_MS } from "@/lib/voice";
import { useSpeak } from "./useSpeak";

// One thing for the voice to say, and what to light up on screen while it is said.
export interface Step {
  text: string;
  mark: string | null; // e.g. "all" for the whole word, "b1" for the second block, "c0" for the first sound card
}

const PAUSE_MS = 300;

// Some voices, like the ones built into Windows, add about a second of silence after the words. So a step moves on
// once the words should be over, without waiting for that silence: a generous guess from the length of the text.
const wordsDoneMs = (text: string, rate: number) => (300 + 65 * text.length) / rate;

// Says a list of steps one after another, the way a tutor models a word: slowly, one part at a time.
export function useSequence(rate = 0.7) {
  const early = useRef<ReturnType<typeof setTimeout>>(undefined);
  const voice = useSpeak(rate);
  const { stop: stopVoice, speak } = voice;
  const [mark, setMark] = useState<string | null>(null);
  const run = useRef(0); // changes whenever the voice is stopped, so an old sequence doesn't carry on
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Returns true if something was being said.
  const stop = useCallback(() => {
    run.current += 1;
    clearTimeout(timer.current);
    clearTimeout(early.current);
    setMark(null);
    return stopVoice();
  }, [stopVoice]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(early.current);
    },
    [],
  );

  const play = useCallback(
    (steps: Step[], onDone?: () => void) => {
      const wasSpeaking = stop();
      const id = run.current;
      const next = (i: number) => {
        if (run.current !== id) return;
        if (i >= steps.length) {
          setMark(null);
          onDone?.();
          return;
        }
        setMark(steps[i].mark);
        let moved = false;
        const moveOn = () => {
          if (moved || run.current !== id) return;
          moved = true;
          clearTimeout(early.current);
          timer.current = setTimeout(() => next(i + 1), PAUSE_MS);
        };
        const last = i === steps.length - 1;
        speak(steps[i].text, moveOn, () => {
          // The next step cuts off any silence left at the end of this one. The last step just ends when it ends.
          if (!last) early.current = setTimeout(moveOn, wordsDoneMs(steps[i].text, rate));
        });
      };
      // Chrome can ignore speech started straight after stopping, so wait a moment when something was cut off.
      if (wasSpeaking) timer.current = setTimeout(() => next(0), AFTER_SILENCE_MS);
      else next(0);
    },
    [stop, speak, rate],
  );

  const say = useCallback((text: string) => play([{ text, mark: null }]), [play]);

  return { mark, play, say, stop, unavailable: voice.unavailable, speaking: mark !== null };
}
