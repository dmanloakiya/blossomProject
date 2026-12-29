"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { CatalogueEntry } from "@/content/activities";
import { useSpeak } from "@/components/activity/useSpeak";
import Icon from "@/components/ui/Icon";

const pillButton = "rounded-[20px] px-3.5 py-2 font-semibold";

// Cards that open a different theme get their own colours.
const themes = {
  speaking: {
    card: "bg-say-soft shadow-[0_10px_24px_rgb(46_107_30/0.18)]",
    edge: "border-say-edge",
    badge: "bg-say",
    title: "text-say",
    text: "text-say/80",
  },
  typing: {
    card: "bg-key-soft shadow-[0_10px_24px_rgb(30_79_145/0.2)]",
    edge: "border-key-edge",
    badge: "bg-key",
    title: "text-key",
    text: "text-key/80",
  },
};

export default function HomeScreen({ activities }: { activities: CatalogueEntry[] }) {
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const voice = useSpeak(0.9);

  const readCard = (a: CatalogueEntry) => {
    setSpeaking(a.id);
    voice.speak(`${a.title}. ${a.description}`, () => setSpeaking(null));
  };

  return (
    <main className="flex min-h-dvh items-start justify-center px-4 pt-8 pb-20 md:px-8 md:pt-14">
      <h1 className="sr-only">Blossom grammar practice</h1>
      <ul className="grid w-full max-w-250 grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
        {activities.map((a) => {
          const theme = a.theme ? themes[a.theme] : null;
          return (
          <li
            key={a.id}
            className={`relative rounded-[14px] border-2 backdrop-blur-sm transition-transform hover:-translate-y-1.25 motion-reduce:transition-none ${
              theme ? theme.card : "bg-white/60"
            } ${
              speaking === a.id ? "animate-pulse-ring border-speaking motion-reduce:animate-none" : theme ? theme.edge : "border-transparent"
            }`}
          >
            <Link href={`/activity/${a.id}`} prefetch={false} className="block h-full rounded-xl p-6 md:p-7">
              {a.badge && <p className={`mb-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide text-white uppercase ${theme?.badge ?? "bg-brand"}`}>{a.badge}</p>}
              <h2 className={`pr-6.5 text-[1.17rem] font-bold ${theme ? theme.title : "text-brand"}`}>{a.title}</h2>
              <p className={`text-[.95rem] ${theme ? theme.text : "text-ink-soft"}`}>{a.description}</p>
            </Link>
            <button
              type="button"
              className="absolute top-2.5 right-2.5 grid size-9 place-items-center rounded-full border border-ink/10 bg-blush/70 text-ink/60"
              aria-label={`Read aloud: ${a.title}`}
              title="Read aloud"
              onClick={() => readCard(a)}
            >
              <Icon name="speaker" size={18} />
            </button>
          </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="fixed right-4.5 bottom-4.5 z-10 grid size-11 place-items-center rounded-full border border-ink/15 bg-blush/85 text-xl text-ink shadow-[0_8px_18px_rgb(76_18_40/0.08)]"
        aria-label="About Blossom"
        title="About Blossom"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="info" size={24} />
      </button>

      <dialog
        ref={dialog}
        className={`m-auto bg-paper text-ink shadow-[0_24px_70px_rgb(76_18_40/0.28)] backdrop:bg-[rgb(43_10_22/0.48)] ${
          expanded ? "h-dvh max-h-dvh w-[min(100vw,920px)] max-w-screen" : "max-h-[80dvh] w-[min(92vw,520px)] rounded-[28px]"
        }`}
        onClose={() => setExpanded(false)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        <div className="p-6 [&_p]:mt-2.5 [&_p]:leading-relaxed">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-[1.17rem] font-bold text-brand-dark">About Blossom 🌸</h2>
            <button type="button" className="grid size-10 flex-none place-items-center rounded-full bg-[#ffe3ef] text-brand-dark" aria-label="Close" title="Close" onClick={() => dialog.current?.close()}><Icon name="close" size={22} /></button>
          </div>
          {!expanded ? (
            <>
              <p>A simple place for children to practise English grammar.</p>
              <p>Easy to read. Easy to use. Learn something every day.</p>
            </>
          ) : (
            <>
              <h3 className="font-bold text-brand-dark">What is Blossom 🌱</h3>
              <p>Blossom is a platform for easy-to-access activities that helps children build a strong grammar foundation and learn confidently with the digital tools they already use.</p>
              <p>It focuses on everyday grammar and vocabulary used in real life.</p>
              <p>Each activity is designed so children can learn step by step at their own pace.</p>
              <p>Children can revisit topics, listen to prompts aloud, and practise in a calm space that feels friendly instead of overwhelming.</p>
              <p>The goal is to support steady learning through small lessons that are easy to understand, easy to repeat, and easy to enjoy.</p>
            </>
          )}
          <div className="mt-4.5 flex gap-2.5">
            <button type="button" className={`${pillButton} bg-[#ff5ea8] text-white`} onClick={() => (expanded ? setExpanded(false) : dialog.current?.close())}>Back</button>
            {!expanded && <button type="button" className={`${pillButton} bg-[#f6e8ef] text-[#875466]`} onClick={() => setExpanded(true)}>Read more</button>}
          </div>
        </div>
      </dialog>
    </main>
  );
}
