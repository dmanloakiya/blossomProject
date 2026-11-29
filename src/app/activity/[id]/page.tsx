import { Suspense } from "react";
import Link from "next/link";
import animalsData from "@/content/english/animals.json";
import knowNoData from "@/content/english/know-no.json";
import WordChoiceActivity from "@/components/activity/WordChoiceActivity";
import FlashcardActivity from "@/components/activity/FlashcardActivity";
import LegacyActivityFrame from "@/components/activity/LegacyActivityFrame";
import type { Activity } from "@/types";

const activities: Record<string, Activity> = {
  "animals-flashcards": animalsData as Activity,
  "know-no": knowNoData as Activity,
};

const legacyActivities: Record<string, { title: string; fileName: string }> = {
  "to-be": { title: 'Verb "To Be"', fileName: "to-be.html" },
  "to-do": { title: "Verb: To Do", fileName: "didanddone.html" },
  "to-have": { title: "Verb: To Have", fileName: "to-have.html" },
  "and-but": { title: "And / But", fileName: "connectorsandbut.html" },
  "so-because": { title: "So / Because", fileName: "connectorssobecause.html" },
  "adjectives-adverbs": {
    title: "Adjectives vs Adverbs",
    fileName: "adverbsvsadjectives.html",
  },
  "then-than": { title: "Then or Than?", fileName: "then-than.html" },
  "describing-stuff": { title: "Adjectives", fileName: "adjectives.html" },
  "character-traits": {
    title: "Character Traits",
    fileName: "chractertraits.html",
  },
  "this-that": { title: "This or That", fileName: "thisandthat.html" },
  "question-words": { title: "Question Words", fileName: "questions.html" },
  "parts-of-speech": {
    title: "Parts of Speech",
    fileName: "parts-of-speech.html",
  },
  "matter-1": { title: "Matter 1", fileName: "matter1.html" },
  "matter-2": { title: "Matter 2", fileName: "matter2.html" },
  "build-sentence": {
    title: "Build the Sentence",
    fileName: "unscramble.html",
  },
  dictionary: { title: "Kids Dictionary", fileName: "dictionary.html" },
};

interface Props {
  params: Promise<{ id: string }>;
}

async function ActivityContent({ params }: Props) {
  const { id } = await params;
  const legacyActivity = legacyActivities[id];

  if (legacyActivity) {
    return <LegacyActivityFrame {...legacyActivity} />;
  }

  const activity = activities[id];

  if (!activity) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#b3054f] to-[#dfd4c0] p-6">
        <div className="rounded-2xl bg-white/85 p-8 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#a9005a]">
            Activity not found
          </h1>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-full bg-[#bd005e] px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to Blossom
          </Link>
        </div>
      </main>
    );
  }

  if (activity.type === "word-choice") {
    return (
      <WordChoiceActivity
        key={activity.id}
        title={activity.title}
        instructions={activity.description}
        {...activity.content}
      />
    );
  }

  if (activity.type === "flashcard") {
    return (
      <FlashcardActivity
        title={activity.title}
        cards={activity.content.cards}
      />
    );
  }

  return <div>Unsupported activity type</div>;
}

export default function ActivityPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#b3054f] to-[#dfd4c0] text-white">
          Loading activity…
        </div>
      }
    >
      <ActivityContent {...props} />
    </Suspense>
  );
}
