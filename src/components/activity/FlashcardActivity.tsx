"use client";

const speech = registry.get<SpeechService>("speech");
const reaction = registry.get<ReactionService>("reaction");

import { useState } from "react";
import type { Flashcard } from "@/types";
import TappableText from "./TappableText";
import { registry } from "@/services";
import type { SpeechService, ReactionService } from "@/types";

interface Props {
  cards: Flashcard[];
  title: string;
}

export default function FlashcardActivity({ cards, title }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showQuestion, setShowQuestion] = useState(false);

  const card = cards[currentIndex];
  const isLast = currentIndex === cards.length - 1;

  const speech = registry.get<SpeechService>("speech");

const handleFlip = () => {
  setIsFlipped(true);
  speech?.speak(card.back);
  reaction?.celebrate("Nice!");
};

  const handleNext = () => {
    if (isLast) return;
    setCurrentIndex((i) => i + 1);
    setIsFlipped(false);
    setShowQuestion(false);
  };

  const handleSpeakFront = () => {
    speech?.speak(card.front);
  };

  return (
    <div className="max-w-lg mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-green-800">{title}</h1>
        <p className="text-sm text-gray-500 mt-1">
          Card {currentIndex + 1} of {cards.length}
        </p>
      </div>

      {/* The Card */}
      <div
        className="bg-white rounded-2xl shadow-lg border-2 border-green-100 p-8 min-h-[220px] flex flex-col items-center justify-center text-center cursor-pointer select-none"
        onClick={!isFlipped ? handleFlip : undefined}
      >
        {!isFlipped ? (
          // FRONT
          <div>
            <p className="text-4xl font-bold text-green-700 mb-4">{card.front}</p>
            <p className="text-sm text-gray-400">Tap the card to reveal</p>
          </div>
        ) : (
          // BACK
          <div className="space-y-4">
            <TappableText
              text={card.back}
              className="text-xl text-gray-800 leading-relaxed"
            />

            {card.question && !showQuestion && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowQuestion(true);
                  speech?.speak(card.question!);
                }}
                className="mt-4 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-medium"
              >
                Show question
              </button>
            )}

            {showQuestion && card.question && (
              <div className="mt-4 p-4 bg-orange-50 rounded-xl">
                <p className="font-medium text-orange-800">{card.question}</p>
                {card.answer && (
                  <p className="text-sm text-orange-600 mt-2">
                    Answer: <strong>{card.answer}</strong>
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4 mt-8">
        <button
          onClick={handleSpeakFront}
          className="px-5 py-2.5 bg-blue-100 text-blue-700 rounded-full font-medium hover:bg-blue-200 transition"
        >
          🔊 Hear word
        </button>

        {isFlipped && !isLast && (
          <button
            onClick={handleNext}
            className="px-5 py-2.5 bg-green-600 text-white rounded-full font-medium hover:bg-green-700 transition"
          >
            Next card →
          </button>
        
          
        
        )}

        {isFlipped && isLast && (
          <p className="px-5 py-2.5 text-green-700 font-medium">
            🎉 You finished!
          </p>
        )}
      </div>
    </div>
  );
}