"use client";

import { registry } from "@/services";
import type { DictionaryService, SpeechService } from "@/types";

interface Props {
  text: string;
  className?: string;
}

export default function TappableText({ text, className = "" }: Props) {
  const words = text.split(/(\s+)/); // keep the spaces

  const handleWordClick = async (word: string) => {
    const clean = word.replace(/[.,!?;:'"]/g, "");
    if (!clean.trim()) return;

    const dictionary = registry.get<DictionaryService>("dictionary");
    const speech = registry.get<SpeechService>("speech");

    const entry = dictionary?.lookup(clean);

    // Always speak the word
    await speech?.speak(clean);

    // If we have a definition, speak it too (after a tiny pause)
    if (entry) {
      setTimeout(() => {
        speech?.speak(entry.definition);
      }, 600);
    }
  };

  return (
    <span className={className}>
      {words.map((word, i) => {
        // If it's just spaces, render normally
        if (!word.trim()) {
          return <span key={i}>{word}</span>;
        }

        return (
          <button
            key={i}
            onClick={() => handleWordClick(word)}
            className="hover:bg-yellow-200 rounded px-0.5 transition-colors cursor-pointer"
            type="button"
          >
            {word}
          </button>
        );
      })}
    </span>
  );
}
