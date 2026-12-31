"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AFTER_SILENCE_MS, silence, utterance } from "@/lib/voice";

// Reads text aloud with the device's own voice. Only one thing is read at a time.
export function useSpeak(rate = 0.85) {
  const [unavailable, setUnavailable] = useState(false);
  const turn = useRef(0); // changes whenever reading stops, so old events are ignored
  const current = useRef<SpeechSynthesisUtterance>(null); // Chrome loses the "finished" event if this isn't kept
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stop = useCallback(() => {
    turn.current += 1;
    clearTimeout(timer.current);
    current.current = null;
    return silence();
  }, []);

  useEffect(() => () => void stop(), [stop]);

  const speak = useCallback(
    (text: string, onDone?: () => void, onStart?: () => void) => {
      const wasSpeaking = stop();
      const synth = window.speechSynthesis;
      if (!synth || !window.SpeechSynthesisUtterance) {
        setUnavailable(true);
        onDone?.();
        return;
      }
      const id = turn.current;
      const start = () => {
        if (turn.current !== id) return;
        const u = utterance(text, rate);
        u.onstart = () => {
          if (turn.current === id) onStart?.();
        };
        u.onend = () => {
          if (turn.current === id) onDone?.();
        };
        u.onerror = (event) => {
          if (turn.current !== id) return;
          // Stopping one reading to start another is not a fault.
          if (event.error !== "interrupted" && event.error !== "canceled") setUnavailable(true);
          onDone?.();
        };
        current.current = u;
        synth.resume(); // Chrome sometimes leaves the voice paused after a while
        synth.speak(u);
      };
      // Start straight away when nothing was playing: iPhones only allow speech started directly by a tap.
      if (wasSpeaking) timer.current = setTimeout(start, AFTER_SILENCE_MS);
      else start();
    },
    [rate, stop],
  );

  return { unavailable, speak, stop };
}
