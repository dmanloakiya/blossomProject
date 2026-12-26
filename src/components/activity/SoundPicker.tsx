"use client";

// The sounds in a game, shown as blocks a grown-up can tap to hear, add to and take away from.

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { soundKey, toBlock } from "@/lib/phonics";
import { toneLook } from "./SoundBlocks";
import { useSequence } from "./useSequence";

export interface SoundGroup {
  name: string;
  sounds: string[];
}

const tool = `grid size-10 place-items-center rounded-full border-2 border-line-strong bg-white text-brand-dark transition hover:border-brand md:size-11 aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white disabled:opacity-50 motion-reduce:transition-none`;

// How a sound is named for screen readers and spoken when tapped: "c, as in city", "silent e".
function describe(spec: string) {
  const b = toBlock(spec);
  if (b.variant === 0) return { name: `silent ${b.text}`, say: `silent ${b.text}`, caption: "silent" };
  const as = b.sound?.as;
  return {
    name: b.variant > 1 && as ? `${b.text}, as in ${as}` : b.text,
    say: b.sound?.say ?? b.text,
    caption: b.variant > 1 ? as : undefined, // only the less usual sounds need a word to tell them apart
  };
}

interface ChipProps {
  spec: string;
  lit: boolean;
  onHear: () => void;
  action?: "add" | "remove";
  onAction?: () => void;
}

function Chip({ spec, lit, onHear, action, onAction }: ChipProps) {
  const b = toBlock(spec);
  const { name, caption } = describe(spec);
  return (
    <span className={`inline-flex overflow-hidden rounded-2xl border-3 transition motion-reduce:transition-none ${toneLook[b.tone]} ${lit ? "-translate-y-0.5 ring-4 ring-reading-edge ring-offset-2" : ""}`}>
      <button type="button" className="grid min-w-11 place-items-center px-2.5 py-1 leading-none md:min-w-12" aria-label={`Hear ${name}`} title={`Hear ${name}`} onClick={onHear}>
        <span className="text-2xl font-extrabold md:text-[26px]">{b.text}</span>
        {caption && <span className="mt-0.5 text-[11px] font-bold">{caption}</span>}
      </button>
      {action && (
        <button
          type="button"
          className={`grid w-8 place-items-center text-white transition active:scale-95 motion-reduce:transition-none ${action === "add" ? "bg-say hover:brightness-110" : "bg-no hover:brightness-110"}`}
          aria-label={`${action === "add" ? "Add" : "Remove"} ${name}`}
          title={`${action === "add" ? "Add" : "Remove"} ${name}`}
          onClick={onAction}
        >
          <Icon name={action === "add" ? "plus" : "minus"} size={18} />
        </button>
      )}
    </span>
  );
}

interface Props {
  groups: SoundGroup[];
  chosen: Set<string>; // sound keys, see soundKey
  onChange: (chosen: Set<string>) => void;
}

export default function SoundPicker({ groups, chosen, onChange }: Props) {
  const [panel, setPanel] = useState<"add" | "remove" | null>(null);
  const voice = useSequence();

  const all = groups.flatMap((g) => g.sounds.map(soundKey));
  const inGame = all.filter((k) => chosen.has(k)); // always in the same order as the groups
  const hear = (key: string) => voice.play([{ text: describe(key).say, mark: key }]);
  const toggle = (key: string, on: boolean) => {
    const next = new Set(chosen);
    if (on) next.add(key);
    else next.delete(key);
    onChange(next);
  };
  const left = groups.map((g) => ({ name: g.name, sounds: g.sounds.map(soundKey).filter((k) => !chosen.has(k)) })).filter((g) => g.sounds.length);

  return (
    <section aria-label="Sounds in the game">
      <p className="font-bold">Sounds in the game</p>
      <p className="text-sm text-ink-soft md:text-base">Tap a sound to hear it.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2" aria-live="polite">
        {inGame.map((k) => (
          <Chip key={k} spec={k} lit={voice.mark === k} onHear={() => hear(k)} action={panel === "remove" ? "remove" : undefined} onAction={() => toggle(k, false)} />
        ))}
        {!inGame.length && <p className="py-2 text-sm text-ink-soft md:text-base">No sounds yet. Add some below.</p>}
      </div>
      <div className="mt-3 flex justify-center gap-3">
        <button type="button" className={tool} aria-pressed={panel === "add"} aria-label={panel === "add" ? "Close the sounds to add" : "Add sounds"} title={panel === "add" ? "Close the sounds to add" : "Add sounds"} onClick={() => setPanel(panel === "add" ? null : "add")}>
          <Icon name={panel === "add" ? "close" : "plus"} size={21} />
        </button>
        <button type="button" className={tool} aria-pressed={panel === "remove"} aria-label={panel === "remove" ? "Done removing" : "Remove sounds"} title={panel === "remove" ? "Done removing" : "Remove sounds"} disabled={!inGame.length && panel !== "remove"} onClick={() => setPanel(panel === "remove" ? null : "remove")}>
          <Icon name={panel === "remove" ? "check" : "minus"} size={21} />
        </button>
      </div>
      {panel === "add" && (
        <div className="mt-4 grid gap-3 rounded-2xl border-2 border-line bg-white/70 p-3 md:p-4">
          {left.map((g) => (
            <div key={g.name}>
              <p className="text-sm font-bold text-ink-soft md:text-base">{g.name}</p>
              <div className="mt-1.5 flex flex-wrap justify-center gap-2">
                {g.sounds.map((k) => (
                  <Chip key={k} spec={k} lit={voice.mark === k} onHear={() => hear(k)} action="add" onAction={() => toggle(k, true)} />
                ))}
              </div>
            </div>
          ))}
          {!left.length && <p className="text-sm text-ink-soft md:text-base">Every sound is in the game.</p>}
        </div>
      )}
    </section>
  );
}
