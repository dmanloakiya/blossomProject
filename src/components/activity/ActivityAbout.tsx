"use client";

// The info button above an activity. It shows what the activity's card says, so a grown-up who joins halfway
// can see at a glance what the activity is for.

import { createContext, useContext, useRef } from "react";
import Icon from "@/components/ui/Icon";
import { button } from "./ui";

const AboutContext = createContext<{ title: string; text: string } | null>(null);

// Wraps an activity, so every screen of it can show the same note without passing it down.
export function AboutProvider({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return <AboutContext value={{ title, text }}>{children}</AboutContext>;
}

export function AboutButton() {
  const note = useContext(AboutContext);
  const dialog = useRef<HTMLDialogElement>(null);
  if (!note) return null;

  return (
    <>
      <button type="button" className={button.nav} aria-label="What is this activity for?" title="What is this activity for?" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Icon name="info" size={21} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="about-title"
        className="m-auto w-[min(92vw,440px)] rounded-[28px] bg-paper text-left text-ink shadow-[0_24px_70px_rgb(76_18_40/0.28)] backdrop:bg-[rgb(43_10_22/0.48)]"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close(); // a tap outside the box closes it
        }}
      >
        <div className="flex items-start gap-3 p-5 md:p-6">
          <div className="flex-1">
            <h2 id="about-title" className="text-xl leading-tight font-extrabold text-brand">{note.title}</h2>
            <p className="mt-2 leading-relaxed">{note.text}</p>
          </div>
          <button type="button" className="grid size-10 flex-none place-items-center rounded-full bg-blush text-brand-dark hover:bg-line" aria-label="Close" title="Close" onClick={() => dialog.current?.close()}>
            <Icon name="close" size={21} />
          </button>
        </div>
      </dialog>
    </>
  );
}
