"use client";

import { useEffect, useState } from "react";

type Panel = "courses" | "info" | "activity" | null;

const activities = [
  {
    title: "Spellings",
    description: "Practise spelling words and build confidence.",
    icon: "🔤",
    accent: "from-sky-100 to-blue-200",
    symbol: "ABC",
  },
  {
    title: "Grammar Games",
    description: "Explore verbs, connecting words, adjectives and more.",
    icon: "📚",
    accent: "from-emerald-100 to-lime-200",
    symbol: "Aa",
  },
  {
    title: "Word Differences",
    description: "Compare words and choose the right one.",
    icon: "💬",
    accent: "from-blue-100 to-indigo-200",
    symbol: "know / no",
  },
  {
    title: "Describe It",
    description: "Find the right words to describe people and things.",
    icon: "✏️",
    accent: "from-orange-100 to-rose-200",
    symbol: "✎",
  },
];

export default function HomeExperience() {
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

  const openActivity = (title: string) => {
    setSelectedActivity(title);
    setPanel("activity");
  };

  return (
    <main className="blossom-home relative min-h-screen overflow-hidden text-[#71334f]">
      <div aria-hidden="true" className="blossom-smoke pointer-events-none absolute inset-x-0 bottom-0 h-[43vh] overflow-hidden">
        <span className="smoke-cloud smoke-cloud-one" />
        <span className="smoke-cloud smoke-cloud-two" />
        <span className="smoke-cloud smoke-cloud-three" />
        <span className="smoke-cloud smoke-cloud-four" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1320px] flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between gap-4 py-5 sm:py-7">
          <a href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Blossom home">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/25 text-3xl shadow-inner sm:h-14 sm:w-14 sm:text-4xl">
              🌸
            </span>
            <span className="text-2xl font-black tracking-tight text-white drop-shadow-sm sm:text-3xl">
              Blossom
            </span>
          </a>

          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setPanel("courses")}
              className="rounded-full border border-white/60 bg-white/85 px-3.5 py-2.5 text-sm font-bold text-[#a9005a] shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:px-6 sm:py-3 sm:text-base"
            >
              <span aria-hidden="true" className="mr-1.5">🎓</span>
              Courses <span aria-hidden="true" className="ml-1 text-xs">🔒</span>
            </button>
            <button
              type="button"
              disabled
              title="My Account is coming soon"
              className="cursor-not-allowed rounded-full border border-white/60 bg-white/85 px-3.5 py-2.5 text-sm font-bold text-[#a9005a]/55 shadow-sm sm:px-6 sm:py-3 sm:text-base"
            >
              <span aria-hidden="true" className="mr-1.5">👤</span>
              <span className="hidden sm:inline">My Account</span>
              <span className="sm:hidden">Account</span>
            </button>
            <button
              type="button"
              onClick={() => setPanel("info")}
              aria-label="About Blossom"
              title="About Blossom"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/60 bg-white/85 text-lg font-black text-[#a9005a] shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:h-12 sm:w-12"
            >
              i
            </button>
          </nav>
        </header>

        <section className="flex flex-1 flex-col items-center pb-24 pt-7 sm:pt-10">
          <div className="mb-9 text-center sm:mb-11">
            <h1 className="text-[clamp(2.35rem,6vw,5rem)] font-black leading-[1.05] tracking-tight text-white drop-shadow-[0_3px_0_rgba(126,0,65,0.12)]">
              Kid Literacy <span className="text-[#ffe34f]">Games</span>
            </h1>
            <p className="mt-4 text-xl font-semibold tracking-wide text-white/95 sm:text-3xl">
              Play <span className="px-1 text-[#ffe34f]">•</span> Learn <span className="px-1 text-[#ffe34f]">•</span> Grow
            </p>
            <div className="mx-auto mt-3 h-1.5 w-40 -rotate-2 rounded-full bg-gradient-to-r from-transparent via-[#ffe34f] to-transparent sm:w-64" />
          </div>

          <div className="grid w-full max-w-[1120px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
            {activities.map((activity) => (
              <button
                key={activity.title}
                type="button"
                onClick={() => openActivity(activity.title)}
                className="group flex min-h-[170px] items-center gap-4 rounded-[2rem] border border-white/70 bg-[#fff1f5]/85 p-5 text-left shadow-[0_12px_30px_rgba(107,0,55,0.13)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:bg-white/95 hover:shadow-[0_18px_36px_rgba(107,0,55,0.2)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-200 sm:min-h-[195px] sm:gap-6 sm:p-7"
              >
                <span className={`flex h-24 w-28 shrink-0 items-center justify-center rounded-[1.6rem] bg-gradient-to-br ${activity.accent} shadow-inner sm:h-32 sm:w-40`}>
                  <span className="flex flex-col items-center justify-center text-center">
                    <span className="text-4xl leading-none drop-shadow-sm sm:text-5xl">{activity.icon}</span>
                    <span className="mt-2 text-sm font-black tracking-tight text-[#a9005a] sm:text-base">{activity.symbol}</span>
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xl font-extrabold leading-tight text-[#bd005e] sm:text-2xl">
                    {activity.title}
                  </span>
                  <span className="mt-2 block text-sm leading-5 text-[#855267] sm:text-base sm:leading-6">
                    {activity.description}
                  </span>
                </span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-2xl font-bold text-[#bd005e] shadow-[0_5px_14px_rgba(120,0,60,0.14)] transition group-hover:translate-x-1 sm:h-12 sm:w-12 sm:text-3xl" aria-hidden="true">
                  ›
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {panel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#52002d]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPanel(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="panel-title"
            className="w-full max-w-md rounded-[2rem] border border-white/80 bg-[#fff2f6] p-6 text-[#71334f] shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#c00064]">Blossom</p>
                <h2 id="panel-title" className="mt-1 text-2xl font-black text-[#a9005a]">
                  {panel === "courses" ? "Courses" : panel === "info" ? "About Blossom" : selectedActivity}
                </h2>
              </div>
              <button type="button" onClick={() => setPanel(null)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-white text-xl text-[#a9005a] shadow-sm">×</button>
            </div>

            {panel === "courses" ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[#e8a5c3] bg-white/70 p-5">
                <span className="text-3xl" aria-hidden="true">🌱</span>
                <p className="mt-3 font-bold text-[#a9005a]">Topic-based courses are coming soon.</p>
                <p className="mt-1 text-sm leading-6 text-[#855267]">Short, interesting topics pupils can complete one at a time.</p>
              </div>
            ) : panel === "info" ? (
              <div className="mt-4 space-y-3 text-sm leading-6 text-[#855267]">
                <p>Blossom is a playful learning space where children can build literacy skills through short, friendly activities.</p>
                <p>Explore words, practise grammar, improve spelling, and grow vocabulary at your own pace.</p>
              </div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-[#855267]">This activity is being prepared and will be available here soon.</p>
            )}

            <button
              type="button"
              onClick={() => setPanel(null)}
              className="mt-7 w-full rounded-full bg-[#bd005e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#99004c]"
            >
              Back to Blossom
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
