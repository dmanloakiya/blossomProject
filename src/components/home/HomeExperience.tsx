"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Panel = "courses" | "info" | "activity" | null;

const activities = [
  {
    id: null,
    title: "Spellings",
    description: "Practise words, letter patterns and correct spelling.",
    icon: "✏️",
    symbol: "ABC",
    color: "bg-[#f4d8e2]",
  },
  {
    id: "to-be",
    title: "Verbs: To Be",
    description: "Practise am, is, are, was and were.",
    icon: "🧩",
    symbol: "BE",
    color: "bg-[#f1dce5]",
  },
  {
    id: "to-do",
    title: "Verbs: To Do",
    description: "Learn how to use do, does and did.",
    icon: "⚙️",
    symbol: "DO",
    color: "bg-[#f5dce3]",
  },
  {
    id: "to-have",
    title: "Verbs: To Have",
    description: "Practise have, has and had.",
    icon: "🎒",
    symbol: "HAVE",
    color: "bg-[#f3dce2]",
  },
  {
    id: "and-but",
    title: "Connecting Words",
    description: "Join ideas using and, but, so and because.",
    icon: "🔗",
    symbol: "… + …",
    color: "bg-[#f4d8e2]",
  },
  {
    id: "adjectives-adverbs",
    title: "Adjectives & Adverbs",
    description: "Tell the difference between describing words and how actions happen.",
    icon: "🎨",
    symbol: "Aa",
    color: "bg-[#f1dce5]",
  },
  {
    id: "know-no",
    title: "Know or No?",
    description: "Choose the right word: know or no.",
    icon: "🔤",
    symbol: "KNOW / NO",
    color: "bg-[#f5dce3]",
  },
  {
    id: "then-than",
    title: "Then or Than?",
    description: "Learn when to use then and when to use than.",
    icon: "⏳",
    symbol: "THEN / THAN",
    color: "bg-[#f3dce2]",
  },
  {
    id: "describing-stuff",
    title: "Describing Stuff",
    description: "Build vocabulary to describe people, places and things.",
    icon: "🖍️",
    symbol: "✦",
    color: "bg-[#f4d8e2]",
  },
  {
    id: "so-because",
    title: "So or Because?",
    description: "Practise choosing the correct connector.",
    icon: "🧷",
    symbol: "SO / BECAUSE",
    color: "bg-[#f1dce5]",
  },
  {
    id: "character-traits",
    title: "Character Traits",
    description: "Choose words that describe people's good qualities.",
    icon: "🌟",
    symbol: "PEOPLE",
    color: "bg-[#f5dce3]",
  },
  {
    id: "this-that",
    title: "This or That?",
    description: "Practise talking about things that are near or far.",
    icon: "👉",
    symbol: "THIS / THAT",
    color: "bg-[#f3dce2]",
  },
  {
    id: "question-words",
    title: "Question Words",
    description: "Use who, what, where, when and why.",
    icon: "❓",
    symbol: "5 Ws",
    color: "bg-[#f4d8e2]",
  },
  {
    id: "parts-of-speech",
    title: "Parts of Speech",
    description: "Explore nouns, pronouns, verbs and other word groups.",
    icon: "📚",
    symbol: "WORDS",
    color: "bg-[#f1dce5]",
  },
  {
    id: "matter-1",
    title: "Matter 1",
    description: "Revise matter, materials and the states of matter.",
    icon: "🧊",
    symbol: "SCIENCE",
    color: "bg-[#f5dce3]",
  },
  {
    id: "matter-2",
    title: "Matter 2",
    description: "Explore atoms, elements, compounds and molecules.",
    icon: "⚛️",
    symbol: "SCIENCE",
    color: "bg-[#f3dce2]",
  },
  {
    id: "build-sentence",
    title: "Build the Sentence",
    description: "Put mixed-up words in the correct order.",
    icon: "🧱",
    symbol: "SENTENCES",
    color: "bg-[#f4d8e2]",
  },
  {
    id: "dictionary",
    title: "Kids Dictionary",
    description: "Look up a word and read its meaning.",
    icon: "📖",
    symbol: "A–Z",
    color: "bg-[#f1dce5]",
  },
];

export default function HomeExperience() {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const [selectedActivity, setSelectedActivity] = useState("");

  useEffect(() => {
    if (!panel) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [panel]);

  const openActivity = (id: string | null, title: string) => {
    if (id) {
      router.push(`/activity/${id}`);
      return;
    }
    setSelectedActivity(title);
    setPanel("activity");
  };

  return (
    <main className="blossom-home relative min-h-screen overflow-hidden text-[#71334f]">
      <div aria-hidden="true" className="blossom-smoke pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] overflow-hidden">
        <span className="smoke-cloud smoke-cloud-one" />
        <span className="smoke-cloud smoke-cloud-two" />
        <span className="smoke-cloud smoke-cloud-three" />
        <span className="smoke-cloud smoke-cloud-four" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-3 py-4 sm:py-5">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Blossom home">
            <span className="text-3xl leading-none sm:text-4xl" aria-hidden="true">🌸</span>
            <span className="text-2xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-3xl">Blossom</span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => setPanel("courses")} className="rounded-full border border-white/70 bg-[#f8e3eb]/90 px-3.5 py-2 text-sm font-bold text-[#a9005a] shadow-sm transition hover:bg-white sm:px-5">
              Courses <span className="ml-1 text-[10px]" aria-hidden="true">▾</span>
            </button>
            <button type="button" disabled title="My Account is coming soon" className="rounded-full border border-white/70 bg-[#f8e3eb]/90 px-3.5 py-2 text-sm font-bold text-[#a9005a]/70 shadow-sm sm:px-5">
              My Account
            </button>
            <button type="button" onClick={() => setPanel("info")} aria-label="About Blossom" title="About Blossom" className="grid h-9 w-9 place-items-center rounded-full border border-white/70 bg-[#f8e3eb]/90 text-base font-extrabold text-[#a9005a] shadow-sm transition hover:bg-white sm:h-10 sm:w-10">
              i
            </button>
          </nav>
        </header>

        <section className="flex flex-1 flex-col items-center pb-16 pt-5 sm:pt-7">
          <div className="mb-6 text-center sm:mb-8">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm sm:text-4xl">
              Kid Literacy Games
            </h1>
          </div>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {activities.map((activity) => (
              <button
                key={activity.title}
                type="button"
                onClick={() => openActivity(activity.id, activity.title)}
                className="group relative flex min-h-[126px] items-start gap-3 rounded-2xl border border-white/65 bg-[#f4dce5]/90 p-3.5 pt-4 text-left shadow-[0_5px_16px_rgba(90,0,45,0.10)] backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:bg-white/95 hover:shadow-[0_9px_22px_rgba(90,0,45,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:min-h-[136px] sm:p-4"
              >
                <span className={`flex h-[58px] w-[60px] shrink-0 flex-col items-center justify-center rounded-xl ${activity.color}`}>
                  <span className="text-2xl leading-none" aria-hidden="true">{activity.icon}</span>
                  <span className="mt-1 text-[9px] font-extrabold tracking-wide text-[#a9005a]">{activity.symbol}</span>
                </span>
                <span className="min-w-0 flex-1 pr-1">
                  <span className="block text-[14px] font-extrabold leading-snug text-[#b60059] sm:text-[15px]">
                    {activity.title}
                  </span>
                  <span className="mt-1.5 block text-xs leading-[1.25rem] text-[#855267]">
                    {activity.description}
                  </span>
                </span>
                <span className="absolute right-2 top-2 text-base leading-none text-[#b60059]/65 transition group-hover:translate-x-0.5" aria-hidden="true">›</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {panel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#52002d]/40 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="panel-title" className="w-full max-w-md rounded-2xl border border-white/80 bg-[#fff2f6] p-5 text-[#71334f] shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#c00064]">Blossom</p>
                <h2 id="panel-title" className="mt-1 text-xl font-extrabold text-[#a9005a]">
                  {panel === "courses" ? "Courses" : panel === "info" ? "About Blossom" : selectedActivity}
                </h2>
              </div>
              <button type="button" onClick={() => setPanel(null)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full bg-white text-lg text-[#a9005a] shadow-sm">×</button>
            </div>

            {panel === "courses" ? (
              <div className="mt-4 rounded-xl border border-dashed border-[#e8a5c3] bg-white/70 p-4">
                <p className="font-bold text-[#a9005a]">Topic-based courses are coming soon.</p>
                <p className="mt-1 text-sm leading-5 text-[#855267]">Short, interesting topics pupils can complete one at a time — one, two or three courses a day.</p>
              </div>
            ) : panel === "info" ? (
              <div className="mt-3 space-y-2 text-sm leading-5 text-[#855267]">
                <p>Blossom is a playful learning platform for children.</p>
                <p>It helps pupils practise spelling, understand grammar, distinguish between similar words, and build useful vocabulary through simple interactive activities.</p>
                <p>Topic-based courses will offer short, focused learning experiences beyond the activity library.</p>
              </div>
            ) : (
              <p className="mt-3 text-sm leading-5 text-[#855267]">The spelling activity has not been included in the old activity archive yet.</p>
            )}

            <button type="button" onClick={() => setPanel(null)} className="mt-5 w-full rounded-full bg-[#bd005e] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#99004c]">
              Back
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
