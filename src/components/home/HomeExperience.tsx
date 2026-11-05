"use client";

import { useEffect, useState } from "react";

type Panel = "courses" | "info" | "activity" | null;

const activities = [
  {
    title: "Spellings",
    description: "Practise spelling words.",
    icon: "📖",
    mark: "ABC",
    markStyle: "text-blue-600",
    iconStyle: "from-sky-100 to-blue-100",
  },
  {
    title: "Grammar Games",
    description: "Learn verbs, connecting words, adjectives and more.",
    icon: "📚",
    mark: "❔",
    markStyle: "text-green-600",
    iconStyle: "from-green-100 to-lime-100",
  },
  {
    title: "Word Differences",
    description: "Compare and choose the correct word.",
    icon: "💬",
    mark: "know  no",
    markStyle: "text-blue-600",
    iconStyle: "from-blue-100 to-cyan-100",
  },
  {
    title: "Describe It",
    description: "Use the right words to describe things.",
    icon: "✏️",
    mark: "✦",
    markStyle: "text-orange-500",
    iconStyle: "from-amber-100 to-orange-100",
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
      <div aria-hidden="true" className="blossom-smoke pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] overflow-hidden">
        <span className="smoke-cloud smoke-cloud-one" />
        <span className="smoke-cloud smoke-cloud-two" />
        <span className="smoke-cloud smoke-cloud-three" />
        <span className="smoke-cloud smoke-cloud-four" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1500px] flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between gap-4 py-5 sm:py-6">
          <a href="/" className="flex shrink-0 items-center gap-3" aria-label="Blossom home">
            <span className="text-4xl leading-none sm:text-6xl" aria-hidden="true">🌸</span>
            <span className="text-3xl font-black tracking-tight text-white drop-shadow-sm sm:text-5xl">
              Blossom
            </span>
          </a>

          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setPanel("courses")}
              className="flex items-center gap-2 rounded-full border border-white/70 bg-[#ffe9f1] px-3.5 py-2.5 text-sm font-extrabold text-[#bd0060] shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:px-7 sm:py-3.5 sm:text-lg"
            >
              <span className="text-xl sm:text-2xl" aria-hidden="true">🎓</span>
              Courses <span className="text-xs opacity-60" aria-hidden="true">🔒</span>
            </button>
            <button
              type="button"
              disabled
              title="My Account is coming soon"
              className="flex cursor-not-allowed items-center gap-2 rounded-full border border-white/70 bg-[#ffe9f1] px-3.5 py-2.5 text-sm font-extrabold text-[#bd0060] opacity-90 shadow-sm sm:px-7 sm:py-3.5 sm:text-lg"
            >
              <span className="text-xl sm:text-2xl" aria-hidden="true">👤</span>
              <span className="hidden sm:inline">My Account</span>
              <span className="sm:hidden">Account</span>
            </button>
            <button
              type="button"
              onClick={() => setPanel("info")}
              aria-label="About Blossom"
              title="About Blossom"
              className="flex items-center gap-2 rounded-full border border-white/70 bg-[#ffe9f1] px-3.5 py-2.5 text-sm font-extrabold text-[#bd0060] shadow-sm transition hover:-translate-y-0.5 hover:bg-white sm:px-6 sm:py-3.5 sm:text-lg"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#bd0060] text-base font-black text-white sm:h-9 sm:w-9 sm:text-xl">i</span>
              <span className="hidden sm:inline">Info</span>
            </button>
          </nav>
        </header>

        <section className="flex flex-1 flex-col items-center pb-24 pt-7 sm:pt-8">
          <div className="mb-9 text-center sm:mb-12">
            <h1 className="text-[clamp(2.6rem,6.4vw,6rem)] font-black leading-[1.04] tracking-tight text-white drop-shadow-[0_3px_0_rgba(126,0,65,0.12)]">
              Kid Literacy <span className="text-[#ffe43d]">Games</span>
            </h1>
            <p className="mt-3 text-2xl font-semibold tracking-wide text-white sm:text-4xl">
              Play <span className="text-[#ffe43d]">•</span> Learn <span className="text-[#ffe43d]">•</span> Grow
            </p>
            <div className="mx-auto mt-2 h-2 w-44 -rotate-2 rounded-full bg-gradient-to-r from-transparent via-[#ffe43d] to-transparent sm:w-80" />
          </div>

          <div className="grid w-full max-w-[1320px] grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-7">
            {activities.map((activity) => (
              <button
                key={activity.title}
                type="button"
                onClick={() => openActivity(activity.title)}
                className="group flex min-h-[174px] items-center gap-4 rounded-[2rem] border border-white/75 bg-[#fff0f5]/90 px-5 py-5 text-left shadow-[0_12px_28px_rgba(104,0,54,0.16)] backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_34px_rgba(104,0,54,0.22)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-200 sm:min-h-[205px] sm:gap-6 sm:px-8 sm:py-6"
              >
                <span className={`relative flex h-24 w-28 shrink-0 items-center justify-center rounded-[1.5rem] bg-gradient-to-br ${activity.iconStyle} sm:h-32 sm:w-44`}>
                  <span className="text-6xl drop-shadow-sm sm:text-7xl">{activity.icon}</span>
                  <span className={`absolute bottom-2 right-2 text-sm font-black tracking-tight sm:bottom-3 sm:right-3 sm:text-lg ${activity.markStyle}`}>
                    {activity.mark}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xl font-extrabold leading-tight text-[#bd005e] sm:text-3xl">
                    {activity.title}
                  </span>
                  <span className="mt-2 block text-sm leading-5 text-[#795267] sm:text-xl sm:leading-7">
                    {activity.description}
                  </span>
                </span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-3xl font-bold leading-none text-[#bd005e] shadow-[0_5px_14px_rgba(120,0,60,0.16)] transition group-hover:translate-x-1 sm:h-14 sm:w-14 sm:text-4xl" aria-hidden="true">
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
