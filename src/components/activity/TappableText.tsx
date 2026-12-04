"use client";

import { useState } from "react";
import { registry } from "@/services";
import type {
  DictionaryEntry,
  DictionaryService,
  SpeechService,
} from "@/types";

interface Props {
  text: string;
  className?: string;
}

interface SelectedWord {
  index: number;
  word: string;
  entry: DictionaryEntry | null;
}

export default function TappableText({ text, className = "" }: Props) {
  const [selectedWord, setSelectedWord] = useState<SelectedWord | null>(null);

  // Split on whitespace while keeping spaces, so every button represents one word.
  const words = text.split(/(\s+)/);

  const handleWordClick = async (word: string, index: number) => {
    const clean = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (!clean) return;

    const dictionary = registry.get<DictionaryService>("dictionary");
    const speech = registry.get<SpeechService>("speech");
    const entry = dictionary?.lookup(clean) ?? null;

    setSelectedWord((current) =>
      current?.index === index ? null : { index, word: clean, entry }
    );

    // Speak the clicked word. Do not let a speech error break the interaction.
    try {
      await speech?.speak(clean);
      if (entry) {
        await speech?.speak(entry.definition);
      }
    } catch (error) {
      console.error("[Blossom] Could not speak the selected word:", error);
    }
  };

  return (
    <span className={className}>
      {words.map((word, i) => {
        if (/^\s+$/.test(word)) {
          return <span key={i}>{word}</span>;
        }

        const isSelected = selectedWord?.index === i;
        const definitionId = "word-definition-" + i;

        return (
          <span key={i} className="relative inline">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                void handleWordClick(word, i);
              }}
              aria-expanded={isSelected}
              aria-controls={isSelected ? definitionId : undefined}
              className={[
                "inline rounded px-0.5 align-baseline select-none cursor-pointer transition-colors",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600",
                isSelected ? "bg-yellow-200" : "hover:bg-yellow-200",
              ].join(" ")}
            >
              {word}
            </button>

            {isSelected && selectedWord && (
              <span
                id={definitionId}
                role="status"
                className="absolute left-0 top-full z-50 mt-2 block w-64 max-w-[min(80vw,20rem)] rounded-xl border border-green-200 bg-white p-4 text-left text-sm text-gray-800 shadow-xl"
              >
                <span className="flex items-start justify-between gap-3">
                  <strong className="text-base capitalize text-green-800">
                    {selectedWord.entry?.word ?? selectedWord.word}
                  </strong>
                  <button
                    type="button"
                    aria-label="Close definition"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedWord(null);
                    }}
                    className="rounded px-2 py-0.5 text-gray-500 hover:bg-gray-100"
                  >
                    ×
                  </button>
                </span>

                {selectedWord.entry ? (
                  <>
                    <span className="mt-2 block leading-relaxed">
                      {selectedWord.entry.definition}
                    </span>
                    {selectedWord.entry.example && (
                      <span className="mt-3 block rounded-lg bg-green-50 p-2 leading-relaxed">
                        <span className="block text-xs font-semibold uppercase tracking-wide text-green-700">
                          Example
                        </span>
                        <span className="mt-1 block">
                          {selectedWord.entry.example}
                        </span>
                      </span>
                    )}
                  </>
                ) : (
                  <span className="mt-2 block leading-relaxed text-gray-600">
                    This word is not in the dictionary yet.
                  </span>
                )}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
