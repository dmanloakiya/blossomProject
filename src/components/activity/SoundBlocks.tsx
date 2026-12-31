"use client";

// Words shown as blocks, one block per sound, coloured when a letter can make more than one sound.

import { useLayoutEffect, useRef, useState } from "react";
import type { Block, Tone } from "@/lib/phonics";

export const toneLook: Record<Tone, string> = {
  plain: "border-line-strong bg-white text-ink",
  first: "border-sound-1 bg-sound-1-soft text-sound-1",
  second: "border-sound-2 bg-sound-2-soft text-sound-2",
  third: "border-sound-3 bg-sound-3-soft text-sound-3",
  silent: "border-dashed border-silent bg-silent-soft text-silent",
};

const toneName: Record<Exclude<Tone, "plain">, string> = {
  first: "usual sound",
  second: "other sound",
  third: "third sound",
  silent: "silent",
};

const lit = "ring-4 ring-reading-edge ring-offset-2 -translate-y-1";

const sizes = {
  big: "min-w-14 px-3 py-1 text-4xl md:min-w-14 md:text-4xl",
  huge: "min-w-20 px-4 py-2 text-6xl md:min-w-22 md:text-7xl",
};

// Fitted blocks are sized in em, so the whole block grows and shrinks with its letters.
const fitted = "min-w-[1.35em] px-[0.28em] py-[0.12em]";
// Letter sizes in px. The smallest still makes a block about 45px tall: big enough for a small finger to tap.
const FIT_MAX = { big: 40, huge: 72 };
const FIT_MIN = 26;

// Finds the letter size that puts every block on one line in the space there is, from FIT_MAX down to FIT_MIN.
// Below that the blocks would be too small to tap, so they wrap onto a second line instead.
function useFitSize(on: boolean, max: number, words: string) {
  const row = useRef<HTMLSpanElement>(null);
  const [px, setPx] = useState(max);

  useLayoutEffect(() => {
    const el = row.current;
    const space = el?.parentElement;
    if (!on || !el || !space) return;
    const fit = () => {
      const kids = [...el.children] as HTMLElement[];
      if (!kids.length) return;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const fixed = gap * (kids.length - 1) + 6 * kids.length; // gaps and borders don't grow with the letters
      const room = space.clientWidth - parseFloat(getComputedStyle(space).paddingLeft) - parseFloat(getComputedStyle(space).paddingRight);
      const used = kids.reduce((sum, k) => sum + k.offsetWidth, 0) + gap * (kids.length - 1);
      const scale = (room - fixed) / Math.max(1, used - fixed);
      // Scale the size asked for, not the size drawn: phones can enlarge text, and the measuring already includes that.
      // Shrink as soon as the word spills over; grow only when there is clearly room, so the size settles.
      setPx((asked) => {
        const ideal = Math.max(FIT_MIN, Math.min(max, Math.floor(asked * scale * 0.97)));
        if (used > room) return ideal < asked ? ideal : asked;
        return ideal > asked + 2 ? ideal : asked;
      });
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(space);
    document.fonts?.ready.then(fit);
    return () => watch.disconnect();
  }, [on, max, words, px]);

  return { row, px };
}

interface Props {
  blocks: Block[];
  mark?: string | null; // "all" lights every block, "b2" lights the third
  size?: keyof typeof sizes;
  fit?: boolean; // shrink the blocks (down to a size still easy to tap) so the word stays on one line
  capitals?: boolean; // show a single letter as Aa
  plain?: boolean; // hide the colours, e.g. before a check is answered
  onTap?: (index: number) => void; // tap a block to hear its sound
}

export default function SoundBlocks({ blocks, mark, size = "big", fit, capitals, plain, onTap }: Props) {
  const { row, px } = useFitSize(!!fit, FIT_MAX[size], blocks.map((b) => b.text).join(" "));
  return (
    <span ref={row} className="inline-flex flex-wrap justify-center gap-2 md:gap-3" style={fit ? { fontSize: px } : undefined}>
      {blocks.map((b, i) => {
        const text = capitals && blocks.length === 1 ? b.text.toUpperCase() + b.text.toLowerCase() : b.text;
        const on = mark === "all" || mark === `b${i}`;
        const look = `inline-grid place-items-center rounded-2xl border-3 font-extrabold leading-tight transition motion-reduce:transition-none ${fit ? fitted : sizes[size]} ${toneLook[plain ? "plain" : b.tone]} ${on ? lit : ""}`;
        return onTap && b.sound ? (
          <button key={i} type="button" className={`${look} enabled:hover:-translate-y-0.5`} aria-label={`${b.text}: hear its sound`} title="Hear this sound" onClick={() => onTap(i)}>
            {text}
          </button>
        ) : (
          <span key={i} className={look}>{text}</span>
        );
      })}
    </span>
  );
}

// What the colours mean. Only the colours on screen are listed.
export function ToneKey({ blocks }: { blocks: Block[] }) {
  const shown = (Object.keys(toneName) as (keyof typeof toneName)[]).filter((t) => blocks.some((b) => b.tone === t));
  if (!shown.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-ink-soft md:text-base" aria-label="What the colours mean">
      {shown.map((t) => (
        <li key={t} className="flex items-center gap-1.5">
          <span className={`inline-block size-3.5 rounded-full border-2 ${toneLook[t]}`} aria-hidden="true" />
          {toneName[t]}
        </li>
      ))}
    </ul>
  );
}
