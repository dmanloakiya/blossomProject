"use client";

import { useEffect, useState } from "react";

export default function HomeExperience() {
  const [noticeOpen, setNoticeOpen] = useState(false);

  useEffect(() => {
    if (!noticeOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNoticeOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [noticeOpen]);

  return (
    <main className="min-h-screen bg-[#f5f8f2] text-slate-800">
      <div className="mx-auto min-h-screen w-full max-w-6xl px-4 sm:px-6 lg:px-10">
        <header className="flex items-center justify-between py-5 sm:py-7">
          <div className="flex items-center gap-2" aria-label="Blossom">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-600 text-2xl text-white shadow-sm">
              ✿
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-emerald-800">
              blossom
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-400 opacity-70 sm:px-4"
              title="Courses are not available yet"
            >
              Courses
            </button>
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-400 opacity-70 sm:px-4"
              title="Accounts are not available yet"
            >
              <span aria-hidden="true">👤 </span>
              <span className="hidden sm:inline">My Account</span>
              <span className="sm:hidden">Account</span>
            </button>
          </div>
        </header>

        <section className="pt-8 sm:pt-12">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
              Popular Activities
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setNoticeOpen(true)}
            className="group flex min-h-36 w-full max-w-xl items-center gap-5 rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 sm:p-7"
          >
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-amber-100 text-4xl text-amber-800">
              ✏️
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-bold text-slate-800 sm:text-2xl">
                Spelling
              </span>
              <span className="mt-2 block text-sm text-slate-500">
                Practise listening and spelling words.
              </span>
            </span>
            <span className="text-2xl text-emerald-700 transition group-hover:translate-x-1" aria-hidden="true">
              →
            </span>
          </button>
        </section>
      </div>

      {noticeOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
          <button
            type="button"
            aria-label="Close message"
            onClick={() => setNoticeOpen(false)}
            className="absolute inset-0 cursor-default"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="notice-title"
            className="relative w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl"
          >
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-50 text-3xl">
              ✏️
            </div>
            <h2 id="notice-title" className="mt-4 text-xl font-extrabold text-slate-800">
              Spelling
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              The spelling activity will be connected here.
            </p>
            <button
              type="button"
              onClick={() => setNoticeOpen(false)}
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
