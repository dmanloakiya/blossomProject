"use client";

import { useEffect, useRef, useState } from "react";

type Activity = {
  title: string;
  description: string;
  icon: string;
  color: string;
  tag?: string;
};

const activities: Activity[] = [
  {
    title: "Spelling Practice",
    description: "Listen, think and spell the word.",
    icon: "✏️",
    color: "bg-amber-100 text-amber-800",
  },
  {
    title: "Action Words",
    description: "Discover words that describe actions.",
    icon: "🏃",
    color: "bg-sky-100 text-sky-800",
  },
  {
    title: "Word Flashcards",
    description: "Explore words, pictures and meanings.",
    icon: "🗂️",
    color: "bg-violet-100 text-violet-800",
  },
  {
    title: "Word Builder",
    description: "Put letters together to make words.",
    icon: "🔤",
    color: "bg-rose-100 text-rose-800",
  },
  {
    title: "Reading Practice",
    description: "Read words and short passages aloud.",
    icon: "📖",
    color: "bg-emerald-100 text-emerald-800",
    tag: "Coming soon",
  },
];

const courses = [
  { name: "English", detail: "Words, spelling and reading", icon: "📚" },
  { name: "Mathematics", detail: "Numbers and problem solving", icon: "🔢" },
  { name: "Science", detail: "Explore the world around you", icon: "🔬" },
  { name: "Animals and Plants", detail: "Discover living things", icon: "🌱" },
  { name: "Creative Arts", detail: "Create, draw and explore", icon: "🎨" },
];

export default function HomeExperience() {
  const [coursesOpen, setCoursesOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!coursesOpen && !notice) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCoursesOpen(false);
        setNotice(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [coursesOpen, notice]);

  const showNotice = (title: string) => {
    setNotice(title);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const distance = endX - touchStartX.current;

    if (distance < -75) setCoursesOpen(true);
    if (distance > 75) setCoursesOpen(false);

    touchStartX.current = null;
  };

  return (
    <main
      className="min-h-screen overflow-hidden bg-[#f5f8f2] text-slate-800"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-10">
        <header className="flex items-center justify-between py-5 sm:py-7">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 rounded-xl text-left"
            aria-label="Blossom home"
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-600 text-2xl text-white shadow-sm">
              ✿
            </span>
            <span>
              <span className="block text-2xl font-extrabold tracking-tight text-emerald-800">
                blossom
              </span>
              <span className="-mt-1 block text-[11px] font-medium tracking-wide text-slate-500">
                LEARN · EXPLORE · GROW
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => showNotice("My Account")}
              className="flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 sm:px-4"
            >
              <span aria-hidden="true">👤</span>
              <span className="hidden sm:inline">My Account</span>
              <span className="sm:hidden">Account</span>
            </button>
          </div>
        </header>

        <section className="relative mt-3 overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 px-6 py-8 text-white shadow-lg shadow-emerald-900/10 sm:mt-5 sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border-[28px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-28 h-52 w-52 rounded-full bg-lime-300/10" />
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-50">
              <span>🌱</span> A LITTLE LEARNING EVERY DAY
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Hello, learner!
              <br />
              <span className="text-lime-200">What shall we explore today?</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-emerald-50 sm:text-base">
              Choose an activity, try something new and let your curiosity grow.
            </p>
            <button
              type="button"
              onClick={() => showNotice("Daily Challenge")}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-lime-50"
            >
              Try a daily challenge <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="absolute bottom-5 right-7 hidden text-[104px] opacity-90 drop-shadow sm:block lg:right-14 lg:text-[130px]" aria-hidden="true">
            🌼
          </div>
        </section>

        <section className="mt-9 sm:mt-11">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                Pick an activity
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                Let's get learning
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              More activities are on the way
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity, index) => (
              <button
                key={activity.title}
                type="button"
                onClick={() => showNotice(activity.title)}
                className="group relative flex min-h-40 items-start gap-4 rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
              >
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl ${activity.color}`}>
                  {activity.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block pr-2 text-lg font-bold text-slate-800">
                    {activity.title}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-slate-500">
                    {activity.description}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
                    Explore <span className="transition group-hover:translate-x-1">→</span>
                  </span>
                </span>
                {activity.tag && (
                  <span className="absolute right-4 top-4 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                    {activity.tag}
                  </span>
                )}
                <span className="absolute right-4 bottom-4 text-xs text-slate-300" aria-hidden="true">
                  {index + 1}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-amber-100 bg-[#fffaf0] p-5 sm:mt-10 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-100 text-2xl">
              ⭐
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-700">
                Your little goal for today
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                Learn one new word
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                A new word today is a new idea tomorrow.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => showNotice("Word Flashcards")}
            className="mt-4 rounded-full border border-amber-200 bg-white px-5 py-2.5 text-sm font-bold text-amber-800 transition hover:bg-amber-100 sm:mt-0"
          >
            Find a word
          </button>
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Blossom Learning</p>
          <button
            type="button"
            onClick={() => setCoursesOpen(true)}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold text-emerald-700 transition hover:bg-emerald-50"
          >
            Explore courses <span aria-hidden="true">←</span>
          </button>
        </footer>
      </div>

      <div
        aria-hidden={!coursesOpen}
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${coursesOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
          <button
            type="button"
            aria-label="Close course menu"
            onClick={() => setCoursesOpen(false)}
            className="absolute inset-0 cursor-default bg-slate-950/40 backdrop-blur-[2px]"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-menu-title"
            className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-[#fbfdf9] p-5 shadow-2xl transition-transform duration-300 ease-out sm:p-7 ${coursesOpen ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                  Keep exploring
                </p>
                <h2 id="course-menu-title" className="mt-1 text-2xl font-extrabold text-slate-800">
                  Course menu
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCoursesOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-xl text-slate-500 shadow-sm hover:bg-slate-100"
                aria-label="Close course menu"
              >
                ×
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <span>🌱</span> New learning adventures are growing
              </div>
              <p className="mt-1 text-xs leading-5 text-emerald-700">
                Courses will open here as their lessons and activities are ready.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {courses.map((course) => (
                <div
                  key={course.name}
                  aria-disabled="true"
                  className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 opacity-65"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-2xl">
                    {course.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-700">{course.name}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{course.detail}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                    <span aria-hidden="true">🔒</span> Soon
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-auto rounded-2xl border border-dashed border-emerald-200 p-4 text-center">
              <p className="text-sm font-semibold text-slate-700">There is more to come!</p>
              <p className="mt-1 text-xs text-slate-500">
                For now, enjoy the activities on the home page.
              </p>
            </div>
          </aside>
        </div>
      )}

      {notice && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
          <button
            type="button"
            aria-label="Close message"
            onClick={() => setNotice(null)}
            className="absolute inset-0 cursor-default"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="notice-title"
            className="relative w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl"
          >
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-3xl">
              🌼
            </div>
            <h2 id="notice-title" className="mt-4 text-xl font-extrabold text-slate-800">
              {notice}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              This is a homepage preview. This feature will be connected when its activity or account system is ready.
            </p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="mt-6 w-full rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Back to Blossom
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
