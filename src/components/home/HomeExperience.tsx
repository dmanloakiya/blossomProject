"use client";

import { useEffect, useState } from "react";

type Panel = "courses" | "info" | "activity" | null;

const activities = [
  { title: "Spellings", icon: "✏️", tone: "bg-amber-100 text-amber-800" },
  { title: "Grammar Games", icon: "🧩", tone: "bg-sky-100 text-sky-800" },
  { title: "Word Differences", icon: "🔤", tone: "bg-violet-100 text-violet-800" },
  { title: "Describe It", icon: "🎨", tone: "bg-rose-100 text-rose-800" },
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
    <main className="relative min-h-screen overflow-hidden bg-[#f5f8f2] text-slate-800">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #f8faf6 0%, #f1f6ef 56%, #dceade 100%)",
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[48vh] overflow-hidden">
        <div
          className="absolute -bottom-28 left-[-12%] h-[27rem] w-[72%] rounded-full opacity-70 blur-[85px]"
          style={{ background: "radial-gradient(ellipse, rgba(255,255,255,.95) 0%, rgba(220,238,224,.65) 42%, transparent 72%)" }}
        />
        <div
          className="absolute -bottom-36 right-[-10%] h-[30rem] w-[75%] rounded-full opacity-80 blur-[95px]"
          style={{ background: "radial-gradient(ellipse, rgba(255,255,255,.9) 0%, rgba(196,224,204,.62) 44%, transparent 73%)" }}
        />
        <div
          className="absolute bottom-[-7rem] left-[22%] h-[22rem] w-[60%] rounded-full opacity-60 blur-[75px]"
          style={{ background: "radial-gradient(ellipse, rgba(246,250,244,.95) 0%, rgba(185,216,194,.5) 48%, transparent 75%)" }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 sm:px-6 lg:px-10">
        <header className="flex items-center justify-between gap-3 py-5 sm:py-7">
          <a href="/" className="flex items-center gap-2" aria-label="Blossom home">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-600 text-2xl text-white shadow-sm">
              ✿
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-emerald-800">
              blossom
            </span>
          </a>

          <nav aria-label="Main navigation" className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPanel("courses")}
              className="rounded-full border border-emerald-200/80 bg-white/75 px-3.5 py-2 text-sm font-semibold text-emerald-800 shadow-sm transition hover:bg-white sm:px-4"
            >
              Courses
            </button>
            <button
              type="button"
              disabled
              title="My Account is coming soon"
              className="cursor-not-allowed rounded-full border border-slate-200 bg-white/60 px-3.5 py-2 text-sm font-semibold text-slate-400 opacity-75 sm:px-4"
            >
              <span aria-hidden="true">👤 </span>
              <span className="hidden sm:inline">My Account</span>
              <span className="sm:hidden">Account</span>
            </button>
            <button
              type="button"
              onClick={() => setPanel("info")}
              aria-label="About Blossom"
              title="About Blossom"
              className="grid h-10 w-10 place-items-center rounded-full border border-emerald-200/80 bg-white/75 text-lg font-bold text-emerald-800 shadow-sm transition hover:bg-white"
            >
              i
            </button>
          </nav>
        </header>

        <section className="flex-1 pb-20 pt-9 sm:pt-14">
          <div className="mb-7">
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
              Learn • Practise • Grow
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">
              Kid Literacy Games
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {activities.map((activity) => (
              <button
                key={activity.title}
                type="button"
                onClick={() => openActivity(activity.title)}
                className="group flex min-h-28 items-center gap-5 rounded-3xl border border-white/90 bg-white/80 p-5 text-left shadow-[0_8px_28px_rgba(40,75,48,0.06)] backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:bg-white hover:shadow-[0_14px_34px_rgba(40,75,48,0.11)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 sm:p-6"
              >
                <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-3xl ${activity.tone}`}>
                  {activity.icon}
                </span>
                <span className="min-w-0 flex-1 text-xl font-bold text-slate-800 sm:text-2xl">
                  {activity.title}
                </span>
                <span className="text-2xl text-emerald-700 transition group-hover:translate-x-1" aria-hidden="true">
                  →
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {panel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPanel(null);
          }}
        >
          {panel === "courses" ? (
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="courses-title"
              className="w-full max-w-md rounded-[2rem] border border-white/80 bg-[#f8fbf6] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Explore</p>
                  <h2 id="courses-title" className="mt-1 text-2xl font-extrabold text-slate-800">Courses</h2>
                </div>
                <button type="button" onClick={() => setPanel(null)} aria-label="Close courses" className="grid h-9 w-9 place-items-center rounded-full bg-white text-xl text-slate-500 hover:text-slate-800">×</button>
              </div>
              <div className="mt-6 rounded-2xl border border-dashed border-emerald-200 bg-white/70 p-5">
                <span className="text-2xl" aria-hidden="true">🌱</span>
                <p className="mt-3 font-bold text-slate-800">Topic-based courses are coming soon.</p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Short, interesting topics pupils can complete one at a time.
                </p>
              </div>
            </section>
          ) : (
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="panel-title"
              className="w-full max-w-md rounded-[2rem] border border-white/80 bg-[#f8fbf6] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Blossom</p>
                  <h2 id="panel-title" className="mt-1 text-2xl font-extrabold text-slate-800">
                    {panel === "info" ? "About Blossom" : selectedActivity}
                  </h2>
                </div>
                <button type="button" onClick={() => setPanel(null)} aria-label="Close information" className="grid h-9 w-9 place-items-center rounded-full bg-white text-xl text-slate-500 hover:text-slate-800">×</button>
              </div>

              {panel === "info" ? (
                <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                  <p>Blossom is a simple place for children to practise English grammar and build vocabulary.</p>
                  <p>Activities are designed to be easy to read, easy to use, and enjoyable to repeat.</p>
                  <p>Children can learn step by step at their own pace, using friendly digital activities.</p>
                </div>
              ) : (
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  This activity is being prepared and will be available here soon.
                </p>
              )}

              <button
                type="button"
                onClick={() => setPanel(null)}
                className="mt-7 w-full rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Back to Blossom
              </button>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
