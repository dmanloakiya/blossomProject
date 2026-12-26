// Small pieces every activity uses, so they all look and behave the same.

import Icon, { type IconName } from "@/components/ui/Icon";
import { button, buttonRow, heading, scoreText } from "./ui";

type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  icon: IconName;
  label: string; // read by screen readers and shown when the mouse rests on the button
  look?: keyof typeof button;
};

export function IconButton({ icon, label, look = "main", className = "", ...rest }: ButtonProps) {
  const size = look === "main" || look === "soft" ? 27 : 21;
  return (
    <button type="button" aria-label={label} title={label} className={`${button[look]} ${className}`} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  );
}

export function SoundToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <IconButton
      look="nav"
      icon={on ? "note" : "noteOff"}
      label={on ? "Sound effects are on" : "Sound effects are off"}
      aria-pressed={on}
      onClick={() => onChange(!on)}
    />
  );
}

// The bar under the card shows how long until the next question.
export function Countdown({ running, ms, turn }: { running: boolean; ms: number; turn: number }) {
  return (
    <div className="mt-3.5 h-2 overflow-hidden rounded-lg" aria-hidden="true">
      {running && <span key={turn} className="block h-full origin-left animate-countdown bg-brand" style={{ animationDuration: `${ms}ms` }} />}
    </div>
  );
}

export function Stars({ turn }: { turn: number }) {
  return (
    <div key={turn} className="pointer-events-none absolute top-[45%] left-1/2 motion-reduce:hidden" aria-hidden="true">
      {["⭐", "✨", "🌸", "⭐", "✨", "🌸", "⭐", "✨"].map((star, i) => (
        <span key={i} className="absolute animate-fly text-3xl opacity-0" style={{ "--angle": `${i * 45}deg` } as React.CSSProperties}>{star}</span>
      ))}
    </div>
  );
}

// The end of a round: score, what to look at again, and what to do next.
interface EndProps {
  score: number;
  total: number;
  message?: string; // replaces the usual heading when everything was right
  missed?: React.ReactNode; // a list of things to practise
  onPractise?: () => void; // practise the missed ones again
  onNew: () => void;
  onChoose: () => void; // back to choosing a level or a set
  banner?: React.ReactNode; // news shown above the heading, e.g. a new level
  next?: { icon: IconName; label: string }; // the new-round button, when it does something more
}

export function RoundEnd({ score, total, message, missed, onPractise, onNew, onChoose, banner, next }: EndProps) {
  const all = score === total;
  return (
    <>
      {banner}
      <h1 className={heading}>{all ? (message ?? "You got them all!") : score >= total / 2 ? "Good work!" : "Keep practising!"}</h1>
      <p className={scoreText}>{score} / {total}</p>
      {!all && missed && (
        <>
          <p className="mt-3">Let&apos;s practise these again:</p>
          {missed}
        </>
      )}
      <div className={buttonRow}>
        {!all && onPractise && <IconButton icon="again" label="Practise these again" onClick={onPractise} />}
        <IconButton icon={next?.icon ?? "shuffle"} label={next?.label ?? "New round"} look={all || next ? "main" : "soft"} onClick={onNew} />
        <IconButton icon="levels" label="Choose again" look="soft" onClick={onChoose} />
      </div>
    </>
  );
}

// A soft round button that stays filled in while chosen: a level, a set, who is playing.
export const pickButton = `${button.soft} aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white`;
