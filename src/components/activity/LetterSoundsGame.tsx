"use client";

import { useState } from "react";
import { shuffle, type LetterSoundsActivity } from "@/lib/activity";
import { soundsOf } from "@/lib/phonics";
import { playResult } from "@/lib/sound";
import ActivityShell from "./ActivityShell";
import { IconButton, SoundToggle } from "./parts";
import { useSequence } from "./useSequence";
import { buttonRow, heading, progressText, scoreText } from "./ui";

// A guardian shows one letter at a time, the child says its sound, and the guardian taps ✓ or ✗.
// The menu chooses which letters and how they are written; the practice always ends back at the menu.

type Case = "capital" | "small" | "mixed";
type Group = "consonants" | "vowels" | "both";
type Say = "name" | "sound"; // what the child is asked for, and what the speaker says

const sayChoices: { value: Say; label: string; ask: string }[] = [
  { value: "name", label: "Letter name", ask: "What is this letter called?" },
  { value: "sound", label: "Letter sound", ask: "What sound does this letter make?" },
];

const VOWELS = [..."aeiou"];
const CONSONANTS = [..."abcdefghijklmnopqrstuvwxyz"].filter((l) => !VOWELS.includes(l));

const caseChoices: { value: Case; show: string; label: string }[] = [
  { value: "capital", show: "A", label: "Capital letters" },
  { value: "small", show: "a", label: "Small letters" },
  { value: "mixed", show: "Aa", label: "Capital and small, mixed" },
];

const groupChoices: { value: Group; show: string; label: string }[] = [
  { value: "consonants", show: "b c d", label: "Consonants" },
  { value: "vowels", show: "a e i", label: "Vowels" },
  { value: "both", show: "a–z", label: "All letters" },
];

// A letter as it is shown: "B" or "b".
function lettersFor(group: Group, letterCase: Case): string[] {
  const pool = group === "vowels" ? VOWELS : group === "consonants" ? CONSONANTS : [...VOWELS, ...CONSONANTS];
  return shuffle(pool).map((l) =>
    letterCase === "capital" || (letterCase === "mixed" && Math.random() < 0.5) ? l.toUpperCase() : l,
  );
}

const pick = `rounded-2xl border-3 border-line-strong bg-white px-4 py-2 font-extrabold text-brand-dark transition enabled:hover:border-brand motion-reduce:transition-none aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white`;

export default function LetterSoundsGame({ activity }: { activity: LetterSoundsActivity }) {
  const [letterCase, setLetterCase] = useState<Case>("mixed");
  const [group, setGroup] = useState<Group>("both");
  const [say, setSay] = useState<Say>("sound");
  const [letters, setLetters] = useState<string[]>([]); // empty while the menu is shown
  const [marks, setMarks] = useState<boolean[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const voice = useSequence();

  const begin = (list: string[]) => {
    voice.stop();
    setLetters(list);
    setMarks([]);
  };
  const toMenu = () => begin([]);

  const corner = <SoundToggle on={soundOn} onChange={setSoundOn} />;

  // ---------- Menu ----------
  if (!letters.length) {
    return (
      <ActivityShell corner={corner}>
        <h1 className={heading}>{activity.title}</h1>
        <p className="mt-3">{activity.instructions}</p>

        <p className="mt-6 font-bold">How should the letters look?</p>
        <div className="mt-3 flex justify-center gap-3 md:gap-4">
          {caseChoices.map((c) => (
            <button key={c.value} type="button" className={`${pick} min-w-16 text-3xl md:min-w-16 md:text-3xl`} aria-label={c.label} title={c.label} aria-pressed={letterCase === c.value} onClick={() => setLetterCase(c.value)}>
              {c.show}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-soft md:text-base">{caseChoices.find((c) => c.value === letterCase)!.label}</p>

        <p className="mt-6 font-bold">Name or sound?</p>
        <SayToggle value={say} onChange={setSay} className="mt-3" />
        <p className="mt-2 text-sm text-ink-soft md:text-base">{sayChoices.find((c) => c.value === say)!.ask}</p>

        <p className="mt-6 font-bold">Which letters?</p>
        <div className="mt-3 flex justify-center gap-3 md:gap-4">
          {groupChoices.map((g) => (
            <button key={g.value} type="button" className={`${pick} text-xl`} aria-label={g.label} title={g.label} aria-pressed={group === g.value} onClick={() => setGroup(g.value)}>
              {g.show}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-soft md:text-base">{groupChoices.find((g) => g.value === group)!.label}</p>

        <div className={buttonRow}>
          <IconButton icon="play" label="Start" onClick={() => begin(lettersFor(group, letterCase))} />
        </div>
      </ActivityShell>
    );
  }

  // ---------- Results, then back to the menu ----------
  if (marks.length === letters.length) {
    const missed = letters.filter((_, i) => !marks[i]);
    const score = letters.length - missed.length;
    return (
      <ActivityShell corner={corner}>
        <h1 className={heading}>{!missed.length ? (say === "sound" ? "All the sounds!" : "All the names!") : score >= letters.length / 2 ? "Good work!" : "Keep practising!"}</h1>
        <p className={scoreText}>{score} / {letters.length}</p>
        {missed.length > 0 && (
          <>
            <p className="mt-3">Letters to practise:</p>
            <p className="mt-3 flex flex-wrap justify-center gap-2">
              {missed.map((l, i) => (
                <span key={i} className="grid min-w-14 place-items-center rounded-2xl border-3 border-no bg-no-soft px-2 text-4xl font-extrabold text-no">{l}</span>
              ))}
            </p>
          </>
        )}
        <div className={buttonRow}>
          {missed.length > 0 && <IconButton icon="again" label="Practise these again" onClick={() => begin(shuffle(missed))} />}
          <IconButton icon="menu" label="Back to the menu" look={missed.length ? "soft" : "main"} onClick={toMenu} />
        </div>
      </ActivityShell>
    );
  }

  // ---------- One letter at a time ----------
  const index = marks.length;
  const letter = letters[index];

  // Short on purpose, so the grown-up and child can keep going: just the name ("B"), or just the usual sound ("buh").
  // The name is read from the capital, because a small "a" on its own is read as the word "a".
  const hear = () =>
    voice.play([{ text: say === "name" ? `${letter.toUpperCase()}.` : (soundsOf(letter)[0]?.say ?? letter), mark: "on" }]);

  const markIt = (right: boolean) => {
    voice.stop();
    if (soundOn) playResult(right);
    setMarks([...marks, right]);
  };

  return (
    <ActivityShell corner={corner}>
      <p className={progressText}>Letter {index + 1} of {letters.length}</p>
      <IconButton
        look="corner"
        icon={voice.unavailable ? "mute" : "speaker"}
        label={voice.unavailable ? "Listening isn't available" : say === "name" ? "Hear the letter name" : "Hear the letter sound"}
        aria-pressed={voice.speaking}
        disabled={voice.unavailable}
        onClick={hear}
      />
      <p
        key={index}
        className={`mx-auto mt-2 grid aspect-square w-[min(55vw,224px)] animate-pop place-items-center rounded-[2rem] border-4 bg-white text-[clamp(100px,36vw,176px)] leading-none font-extrabold text-ink motion-reduce:animate-none ${
          voice.speaking ? "border-reading-edge" : "border-line"
        }`}
        aria-live="polite"
      >
        {letter}
      </p>
      <p className="mt-4 text-sm text-ink-soft md:text-base">{sayChoices.find((c) => c.value === say)!.ask}</p>
      <SayToggle value={say} onChange={(v) => { voice.stop(); setSay(v); }} className="mt-2" small />
      <div className={buttonRow}>
        <IconButton icon="check" label="Said the sound" onClick={() => markIt(true)} />
        <IconButton icon="close" label="Not yet" look="soft" className="text-no" onClick={() => markIt(false)} />
      </div>
    </ActivityShell>
  );
}

// Two buttons side by side: hear and ask for the letter's name, or its sound.
function SayToggle({ value, onChange, className = "", small }: { value: Say; onChange: (v: Say) => void; className?: string; small?: boolean }) {
  return (
    <div className={`inline-flex rounded-full border-3 border-line-strong bg-white p-1 ${className}`} role="group" aria-label="Name or sound">
      {sayChoices.map((c) => (
        <button
          key={c.value}
          type="button"
          className={`rounded-full font-bold text-brand-dark transition motion-reduce:transition-none aria-pressed:bg-brand aria-pressed:text-white ${small ? "px-3.5 py-1 text-sm" : "px-5 py-2 text-lg"}`}
          aria-pressed={value === c.value}
          onClick={() => onChange(c.value)}
        >
          {c.value === "name" ? "Name" : "Sound"}
        </button>
      ))}
    </div>
  );
}
