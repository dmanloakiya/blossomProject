// The pieces of the typing screen: the row of letter spheres, the keyboard picture, and typist avatars.

import Icon from "@/components/ui/Icon";
import { fingerOf, KEY_ROWS, type Finger } from "@/lib/typing";

// ---------- The letter spheres ----------

// Each sphere is lit from the top left, like a marble. (Written out in full so Tailwind finds every class.)
const sphereLook = {
  waiting:
    "bg-[radial-gradient(circle_at_32%_28%,#fff,var(--color-key-soft)_42%,var(--color-key-edge))] text-key shadow-[0_4px_10px_rgb(30_79_145/0.22)]",
  current:
    "bg-[radial-gradient(circle_at_32%_28%,#fff,#fff3b0_42%,#facc15)] scale-125 animate-bob text-ink shadow-[0_10px_22px_rgb(202_138_4/0.45)] ring-4 ring-white",
  wrong:
    "bg-[radial-gradient(circle_at_32%_28%,#fff,#fecaca_42%,#ef4444)] scale-125 animate-shake text-white shadow-[0_10px_22px_rgb(220_38_38/0.4)] ring-4 ring-white",
  // typed right first time
  right: "bg-[radial-gradient(circle_at_32%_28%,#fff,#bbf7d0_42%,#22c55e)] -translate-y-3 scale-60 text-ok opacity-45",
  // typed right after a mistake
  fixed: "bg-[radial-gradient(circle_at_32%_28%,#fff,#fed7aa_42%,#f97316)] -translate-y-3 scale-60 text-no opacity-45",
};

interface QueueProps {
  text: string;
  index: number; // the key to type next
  missed: Set<number>; // keys that had a mistake
  wrong: { i: number; n: number } | null; // the sphere to shake, and a count so the shake replays
}

// The keys to type, as a row of spheres. The row slides left as each key is typed, so the glowing
// sphere always sits in the same place.
export function SphereQueue({ text, index, missed, wrong }: QueueProps) {
  return (
    <div
      className="relative h-24 overflow-hidden [--step:52px] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] md:h-28 md:[--step:66px]"
      aria-hidden="true"
    >
      <div
        className="absolute top-1/2 left-[32%] flex transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{ transform: `translate(calc(var(--step) * ${-index} - var(--step) / 2), -50%)` }}
      >
        {[...text].map((c, i) => {
          const state = i < index ? (missed.has(i) ? "fixed" : "right") : i === index ? (wrong?.i === i ? "wrong" : "current") : "waiting";
          return (
            <span key={i} className="grid w-(--step) place-items-center">
              <span
                key={state === "wrong" ? `wrong${wrong?.n}` : "sphere"} // a new key replays the shake; otherwise it animates between looks
                className={`grid size-11 place-items-center rounded-full font-mono text-xl font-extrabold transition-all duration-200 motion-reduce:animate-none motion-reduce:transition-none md:size-14 md:text-2xl ${sphereLook[state]}`}
              >
                {c === " " ? <span className="text-base md:text-lg">␣</span> : c}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ---------- The keyboard picture ----------

const fingerLook: Record<Finger, string> = {
  pinky: "border-finger-pinky bg-finger-pinky/30",
  ring: "border-finger-ring bg-finger-ring/30",
  middle: "border-finger-middle bg-finger-middle/30",
  index: "border-finger-index bg-finger-index/30",
  thumb: "border-finger-thumb bg-finger-thumb/40",
};

const fingerDot: Record<Finger, string> = {
  pinky: "bg-finger-pinky",
  ring: "bg-finger-ring",
  middle: "bg-finger-middle",
  index: "bg-finger-index",
  thumb: "bg-finger-thumb",
};

const keySize = "h-[clamp(26px,7vw,40px)] w-[clamp(22px,6.4vw,40px)]";

function Key({ k, active, fresh, next, wide }: { k: string; active: boolean; fresh: boolean; next: boolean; wide?: boolean }) {
  const look = next
    ? "scale-110 border-reading-edge bg-reading text-ink shadow-[0_0_0_4px_rgb(255_224_102/0.6)]"
    : active
      ? `${fingerLook[fingerOf(k)]} text-ink`
      : "border-line bg-white/40 text-ink/25";
  return (
    <span
      className={`relative grid place-items-center rounded-lg border-2 font-mono text-sm font-bold transition motion-reduce:transition-none md:text-base ${wide ? "h-[clamp(26px,7vw,40px)] w-[55%]" : keySize} ${look} ${fresh && !next ? "underline decoration-2 underline-offset-4" : ""}`}
    >
      {wide ? "space" : k}
      {/* The bumps on F and J that fingers find without looking */}
      {(k === "f" || k === "j") && <span className="absolute bottom-0.5 h-0.5 w-2 rounded bg-current" />}
    </span>
  );
}

interface KeyboardProps {
  active: string[]; // keys unlocked at this level
  fresh: string[]; // keys this level adds
  next?: string; // the key to press now
}

// A picture of the keyboard. Unlocked keys show which finger presses them; the next key glows.
export function KeyboardMap({ active, fresh, next }: KeyboardProps) {
  const props = (k: string) => ({ k, active: active.includes(k), fresh: fresh.includes(k), next: next === k });
  return (
    <div className="mt-5 grid justify-items-center gap-1 select-none md:gap-1.5" aria-hidden="true">
      {KEY_ROWS.map((row, r) => (
        <div key={r} className={`flex gap-1 md:gap-1.5 ${r === 1 ? "pl-[clamp(8px,2.5vw,16px)]" : r === 2 ? "pr-[clamp(8px,2.5vw,24px)]" : ""}`}>
          {row.map((k) => <Key key={k} {...props(k)} />)}
        </div>
      ))}
      <div className="flex w-full justify-center">
        <Key {...props(" ")} wide />
      </div>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-ink-soft md:text-sm">
        {(Object.keys(fingerDot) as Finger[]).map((f) => (
          <li key={f} className="flex items-center gap-1">
            <span className={`size-2.5 rounded-full ${fingerDot[f]}`} />
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Typists ----------

export function Avatar({ name, color, size = "md" }: { name: string; color: string; size?: "md" | "lg" }) {
  return (
    <span
      className={`grid flex-none place-items-center rounded-full font-extrabold text-white shadow-[inset_0_-4px_0_rgb(0_0_0/0.15)] ${size === "lg" ? "size-16 text-3xl" : "size-11 text-xl"}`}
      style={{ background: color }}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export function StarRow({ stars, size = 16 }: { stars: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${stars} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <span key={n} className={n <= stars ? "text-[#f5b301]" : "text-line"}>
          <Icon name="star" size={size} />
        </span>
      ))}
    </span>
  );
}
