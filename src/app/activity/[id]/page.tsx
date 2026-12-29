import { Suspense } from "react";
import { gameActivities } from "@/content/activities";
import type { GameActivity } from "@/lib/activity";
import ActivityShell from "@/components/activity/ActivityShell";
import { AboutProvider } from "@/components/activity/ActivityAbout";
import MultipleChoiceGame from "@/components/activity/MultipleChoiceGame";
import SentenceBuilderGame from "@/components/activity/SentenceBuilderGame";
import LetterSoundsGame from "@/components/activity/LetterSoundsGame";
import SaySpellGame from "@/components/activity/SaySpellGame";
import TypingGame from "@/components/activity/TypingGame";

interface Props {
  params: Promise<{ id: string }>;
}

// Every activity is built ahead of time as a plain page, so it can be served as a file and saved for offline use.
// Any other id is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(gameActivities).map((id) => ({ id }));
}

async function ActivityContent({ params }: Props) {
  const { id } = await params;

  const activity = Object.hasOwn(gameActivities, id) ? gameActivities[id] : undefined;

  if (!activity) {
    return (
      <ActivityShell>
        <h1 className="text-3xl font-extrabold text-brand">Activity not found</h1>
      </ActivityShell>
    );
  }

  return (
    <AboutProvider title={activity.card.title} text={activity.card.description}>
      <Game activity={activity} />
    </AboutProvider>
  );
}

function Game({ activity }: { activity: GameActivity }) {
  switch (activity.type) {
    case "sentence-builder":
      return <SentenceBuilderGame key={activity.id} activity={activity} />;
    case "letter-sounds":
      return <LetterSoundsGame key={activity.id} activity={activity} />;
    case "say-spell":
      return <SaySpellGame key={activity.id} activity={activity} />;
    case "typing":
      return <TypingGame key={activity.id} activity={activity} />;
    default:
      return <MultipleChoiceGame key={activity.id} activity={activity} />;
  }
}

export default function ActivityPage(props: Props) {
  return (
    <Suspense fallback={<p className="p-6 text-white">Loading activity…</p>}>
      <ActivityContent {...props} />
    </Suspense>
  );
}
