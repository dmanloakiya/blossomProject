import { Suspense } from "react";
import animalsData from "@/content/english/animals.json";
import FlashcardActivity from "@/components/activity/FlashcardActivity";
import type { Activity } from "@/types";

const activities: Record<string, Activity> = {
  "animals-flashcards": animalsData as Activity,
};

interface Props {
  params: Promise<{ id: string }>;
}

async function ActivityContent({ params }: Props) {
  const { id } = await params;
  const activity = activities[id];

  if (!activity) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">Activity not found</h1>
      </div>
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
        <div className="p-10 text-center text-gray-500">
          Loading activity...
        </div>
      }
    >
      <ActivityContent {...props} />
    </Suspense>
  );
}