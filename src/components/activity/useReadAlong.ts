"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AFTER_SILENCE_MS, silence, utterance } from "@/lib/voice";

// What is being read right now: a word in the question, the whole question, or a choice.
export type Highlight =
  | { part: "word"; index: number }
  | { part: "sentence" }
  | { part: "choice"; index: number }
  | null;

const PAUSE_MS = 350;

export function useReadAlong() {
  const [highlight, setHighlight] = useState<Highlight>(null);
  const [unavailable, setUnavailable] = useState(false);
  const run = useRef(0); // changes whenever reading stops, so old events are ignored
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const current = useRef<SpeechSynthesisUtterance>(null); // some browsers drop events without this

  // Returns true if something was being read.
  const cancel = useCallback(() => {
    run.current += 1;
    clearTimeout(timer.current);
    return silence();
  }, []);

  const stop = useCallback(() => {
    setHighlight(null);
    return cancel();
  }, [cancel]);

  useEffect(() => () => void cancel(), [cancel]);

  // Reads the question first, then each choice in the order shown.
  const read = useCallback(
    (words: string[], choices: string[]) => {
      const wasSpeaking = stop();
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        setUnavailable(true);
        return;
      }
      const id = run.current;

      const say = (text: string, onStart: () => void, onDone: () => void, onWord?: (charIndex: number) => void) => {
        const speech = utterance(text, 0.8);
        speech.onstart = () => { if (run.current === id) onStart(); };
        speech.onend = () => {
          if (run.current === id) timer.current = setTimeout(onDone, PAUSE_MS);
        };
        speech.onerror = (event) => {
          if (run.current !== id) return;
          setHighlight(null);
          if (event.error !== "interrupted" && event.error !== "canceled") setUnavailable(true);
        };
        if (onWord) {
          speech.onboundary = (event) => {
            if (run.current === id && event.name !== "sentence") onWord(event.charIndex);
          };
        }
        current.current = speech;
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(speech);
      };

      const readChoice = (i: number) => {
        if (i >= choices.length) {
          setHighlight(null);
          return;
        }
        say(choices[i], () => setHighlight({ part: "choice", index: i }), () => readChoice(i + 1));
      };

      // A blank is read as the word "blank", so the answer is never given away.
      const spoken = words.map((word) => word.replace("___", "blank"));
      const starts: number[] = [];
      spoken.reduce((position, word) => {
        starts.push(position);
        return position + word.length + 1;
      }, 0);

      // Chrome can ignore speech started straight after stopping, so wait a moment when something was cut off.
      const begin = () => {
        if (run.current !== id) return; // stopped while waiting
        say(
          spoken.join(" "),
          // Shown until the voice reports its first word. Some voices never do.
          () => setHighlight((now) => (now?.part === "word" ? now : { part: "sentence" })),
          () => readChoice(0),
          (charIndex) => {
            const index = starts.filter((start) => start <= charIndex).length - 1;
            if (index >= 0) setHighlight({ part: "word", index });
          },
        );
      };
      if (wasSpeaking) timer.current = setTimeout(begin, AFTER_SILENCE_MS);
      else begin();
    },
    [stop],
  );

  return { highlight, unavailable, read, stop };
}
