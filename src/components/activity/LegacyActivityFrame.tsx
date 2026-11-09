"use client";

import Link from "next/link";
import { useRef, useState } from "react";

interface Props {
  fileName: string;
  title: string;
}

const fallbackInfo =
  "Read the instructions and complete the activity. Use the speaker button to hear the activity card. Words included in the Blossom dictionary can be selected to see their meanings.";

export default function LegacyActivityFrame({ fileName, title }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoText, setInfoText] = useState(fallbackInfo);

  const loadEnhancements = () => {
    const activityDocument = iframeRef.current?.contentDocument;
    if (!activityDocument || activityDocument.getElementById("blossom-activity-enhancements")) return;

    const addActivityEnhancements = () => {
      if (activityDocument.getElementById("blossom-activity-enhancements")) return;
      const script = activityDocument.createElement("script");
      script.id = "blossom-activity-enhancements";
      script.src = "/legacy/legacy-activity.js";
      script.async = true;
      activityDocument.body.appendChild(script);
    };

    if (activityDocument.getElementById("blossom-dictionary-data")) {
      addActivityEnhancements();
      return;
    }

    const dictionaryScript = activityDocument.createElement("script");
    dictionaryScript.id = "blossom-dictionary-data";
    dictionaryScript.src = "/legacy/legacy-dictionary.js";
    dictionaryScript.onload = addActivityEnhancements;
    dictionaryScript.onerror = addActivityEnhancements;
    activityDocument.head.appendChild(dictionaryScript);
  };

  const toggleInfo = () => {
    if (!infoOpen) {
      try {
        const document = iframeRef.current?.contentDocument;
        const infoElement = document?.querySelector<HTMLElement>(
          "#info, #infoPanel, #info-panel, .info-panel",
        );
        const content = infoElement?.textContent?.replace(/\s+/g, " ").trim();
        setInfoText(content || fallbackInfo);
      } catch {
        setInfoText(fallbackInfo);
      }
    }
    setInfoOpen((open) => !open);
  };

  return (
    <main className="fixed inset-0 isolate overflow-hidden bg-[#dfd4c0]">
      <iframe
        ref={iframeRef}
        title={title}
        src={`/legacy/${fileName}`}
        onLoad={loadEnhancements}
        className="absolute inset-0 z-0 h-full w-full border-0 bg-transparent"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center p-3 sm:p-4">
        <header className="pointer-events-auto flex w-full max-w-[760px] items-center gap-2 rounded-full border border-white/70 bg-white/80 px-2.5 py-2 text-[#914aa7] shadow-[0_8px_30px_rgba(76,18,40,0.18)] backdrop-blur-xl sm:gap-3 sm:px-3">
          <Link href="/" className="shrink-0 rounded-full bg-[#bd005e] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#99004c] sm:px-4 sm:text-sm">
            <span aria-hidden="true">← </span>Home
          </Link>
          <h1 className="min-w-0 flex-1 truncate text-center text-xs font-extrabold sm:text-base">{title}</h1>
          <button type="button" onClick={toggleInfo} aria-label="Activity information" aria-expanded={infoOpen}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#d9b3c8] bg-white text-sm font-black text-[#a9005a] transition hover:bg-[#fff0f6] sm:h-10 sm:w-10">
            i
          </button>
        </header>
      </div>
      {infoOpen && (
        <section role="dialog" aria-label="Activity information"
          className="absolute left-1/2 top-[76px] z-30 w-[min(360px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl border border-white/80 bg-[#fff8fb]/95 p-4 text-sm leading-6 text-[#71334f] shadow-xl backdrop-blur-xl">
          <div className="mb-1 flex items-center justify-between gap-3">
            <h2 className="font-extrabold text-[#a9005a]">About this activity</h2>
            <button type="button" onClick={() => setInfoOpen(false)} aria-label="Close information"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-lg font-bold text-[#a9005a]">×</button>
          </div>
          <p className="whitespace-pre-line">{infoText}</p>
        </section>
      )}
    </main>
  );
}
