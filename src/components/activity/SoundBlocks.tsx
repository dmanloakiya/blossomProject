// Words shown as blocks, one block per sound, coloured when a letter can make more than one sound.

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

interface Props {
  blocks: Block[];
  mark?: string | null; // "all" lights every block, "b2" lights the third
  size?: keyof typeof sizes;
  capitals?: boolean; // show a single letter as Aa
  plain?: boolean; // hide the colours, e.g. before a check is answered
  onTap?: (index: number) => void; // tap a block to hear its sound
}

export default function SoundBlocks({ blocks, mark, size = "big", capitals, plain, onTap }: Props) {
  return (
    <span className="inline-flex flex-wrap justify-center gap-2 md:gap-3">
      {blocks.map((b, i) => {
        const text = capitals && blocks.length === 1 ? b.text.toUpperCase() + b.text.toLowerCase() : b.text;
        const on = mark === "all" || mark === `b${i}`;
        const look = `inline-grid place-items-center rounded-2xl border-3 font-extrabold leading-tight transition motion-reduce:transition-none ${sizes[size]} ${toneLook[plain ? "plain" : b.tone]} ${on ? lit : ""}`;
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
