// src/services/speech.ts

import type { SpeechService, SpeakOptions } from "@/types";

function splitIntoWords(text: string): string[] {
  // Keep punctuation attached to words so speech sounds natural
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export const speechService: SpeechService = {
  name: "speech",

  init() {
    // Just check that the browser supports speech
    if (typeof window === "undefined" || !window.speechSynthesis) {
      console.warn("[Blossom] SpeechSynthesis is not available in this browser.");
    }
  },

  speak(text: string, options: SpeakOptions = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        reject(new Error("SpeechSynthesis not supported"));
        return;
      }

      // Stop any current speech
      window.speechSynthesis.cancel();

      const words = splitIntoWords(text);
      if (words.length === 0) {
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.rate = options.rate ?? 0.95;   // slightly slower is better for kids
      utterance.pitch = options.pitch ?? 1;
      utterance.lang = options.lang ?? "en-US";

      // Some browsers support word boundary events
      let wordIndex = 0;

      utterance.onboundary = (event) => {
        if (event.name === "word" && options.onWord) {
          // Approximate current word
          if (wordIndex < words.length) {
            options.onWord(words[wordIndex], wordIndex);
            wordIndex++;
          }
        }
      };

      utterance.onend = () => {
        options.onEnd?.();
        resolve();
      };

      utterance.onerror = (event) => {
        // "interrupted" is normal when we cancel, so ignore it
        if (event.error !== "interrupted") {
          console.error("[Blossom] Speech error:", event.error);
          reject(new Error(event.error));
        } else {
          resolve();
        }
      };

      // Fallback: if the browser doesn't fire boundary events well,
      // we still call onWord for the first word
      if (options.onWord && words.length > 0) {
        options.onWord(words[0], 0);
      }

      window.speechSynthesis.speak(utterance);
    });
  },

  stop() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  },

  isSpeaking() {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return false;
    }
    return window.speechSynthesis.speaking;
  },
};