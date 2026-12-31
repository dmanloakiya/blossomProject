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
// The menu chooses which letters and how they are written. The practice never ends by itself: it goes round and round
// the letters until the grown-up finishes (to see the summary) or goes back to the options.

type Case = "capital" | "small" | "mixed";
type Group = "consonants" | "vowels" | "both";
type Say = "name" | "sound"; // what the child is asked for, and what the speaker says
type Mark = boolean | null; // said it, not yet, or not marked yet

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
  const [marks, setMarks] = useState<Mark[]>([]); // one per letter: null until the grown-up marks it
  const [current, setCurrent] = useState(0); // the letter being shown
  const [overview, setOverview] = useState(false); // every letter in the session, to jump to one
  const [summary, setSummary] = useState(false); // the results, shown only when the grown-up finishes
  const [soundOn, setSoundOn] = useState(true);
  const voice = useSequence();

  const begin = (list: string[]) => {
    voice.stop();
    setLetters(list);
    setMarks(list.map(() => null));
    setCurrent(0);
    setOverview(false);
    setSummary(false);
  };
  const toMenu = () => begin([]);
  const finish = () => {
    voice.stop();
    setOverview(false);
    setSummary(true);
  };
  // From the summary straight back to one letter, keeping every mark so far.
  const resume = (i = current) => {
    setCurrent(i);
    setSummary(false);
  };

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

  // ---------- Summary: only when the grown-up finishes ----------
  if (summary) {
    const said = marks.filter((m) => m === true).length;
    const missedAt = letters.flatMap((_, i) => (marks[i] === false ? [i] : []));
    const unchecked = marks.filter((m) => m === null).length;
    const checkedCount = said + missedAt.length;
    const title = !checkedCount
      ? "No letters checked yet"
      : !missedAt.length && !unchecked
        ? say === "sound" ? "All the sounds!" : "All the names!"
        : said >= checkedCount / 2 ? "Good work!" : "Keep practising!";
    return (
      <ActivityShell corner={corner}>
        <h1 className={heading}>{title}</h1>
        {checkedCount > 0 && <p className={scoreText}>{said} / {checkedCount}</p>}
        <p className="mt-2 text-sm text-ink-soft md:text-base">
          {said} said · {missedAt.length} not yet{unchecked > 0 && ` · ${unchecked} not checked`}
        </p>
        {missedAt.length > 0 && (
          <>
            <p className="mt-4">Letters to practise (tap one to try it now):</p>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">
              {missedAt.map((i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="grid min-w-14 place-items-center rounded-2xl border-3 border-no bg-no-soft px-2 text-4xl font-extrabold text-no transition hover:-translate-y-0.5 motion-reduce:transition-none"
                    aria-label={`Try ${letters[i]} now`}
                    title={`Try ${letters[i]} now`}
                    onClick={() => resume(i)}
                  >
                    {letters[i]}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className={buttonRow}>
          {missedAt.length > 0 && (
            <IconButton icon="again" label="Practise only the not-yet letters" onClick={() => begin(shuffle(missedAt.map((i) => letters[i])))} />
          )}
          <IconButton icon="play" label="Keep going" look={missedAt.length ? "soft" : "main"} onClick={() => resume()} />
          <IconButton icon="shuffle" label="Start these letters again" look="soft" onClick={() => begin(shuffle(letters))} />
          <IconButton icon="menu" label="Back to the options" look="soft" onClick={toMenu} />
        </div>
      </ActivityShell>
    );
  }

  // ---------- One letter at a time ----------
  const index = current;
  const letter = letters[index];
  const checked = marks.filter((m) => m !== null).length;
  const soundOf = (l: string) => soundsOf(l)[0]?.say ?? l;

  // Short on purpose, so the grown-up and child can keep going: just the name ("B"), or just the usual sound ("buh").
  // The name is read from the capital, because a small "a" on its own is read as the word "a".
  const hear = () =>
    voice.play([{ text: say === "name" ? `${letter.toUpperCase()}.` : soundOf(letter), mark: "on" }]);

  // Marks the letter shown and moves on to the next one, going back to the first after the last, so the practice keeps
  // going until the grown-up finishes. Marking a letter again replaces its old mark.
  const markIt = (right: boolean) => {
    voice.stop();
    if (soundOn) playResult(right);
    setMarks(marks.map((m, i) => (i === index ? right : m)));
    setCurrent((index + 1) % letters.length);
  };
  const allChecked = checked === letters.length;

  const jumpTo = (i: number) => {
    voice.stop();
    setCurrent(i);
    setOverview(false);
  };

  return (
    <ActivityShell corner={corner}>
      <p className={progressText}>
        Letter {index + 1} of {letters.length} · {allChecked ? "all checked" : `${checked} checked`}
      </p>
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
        className={`mx-auto mt-2 grid aspect-square ${marks[index] === true ? "bg-ok-soft!" : marks[index] === false ? "bg-no-soft!" : ""} w-[min(55vw,224px)] animate-pop place-items-center rounded-[2rem] border-4 bg-white text-[clamp(100px,36vw,176px)] leading-none font-extrabold text-ink motion-reduce:animate-none ${
          voice.speaking ? "border-reading-edge" : "border-line"
        }`}
        aria-live="polite"
      >
        {letter}
      </p>
      <p className="mt-4 text-sm text-ink-soft md:text-base">{sayChoices.find((c) => c.value === say)!.ask}</p>
      <SayToggle value={say} onChange={(v) => { voice.stop(); setSay(v); }} className="mt-2" small />
      <div className={buttonRow}>
        <IconButton icon="check" label={say === "name" ? "Said the name" : "Said the sound"} onClick={() => markIt(true)} />
        <IconButton icon="close" label="Not yet" look="soft" className="text-no" onClick={() => markIt(false)} />
        <IconButton
          icon="levels"
          label={overview ? "Hide all the letters" : "Show all the letters"}
          look="soft"
          className="aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
          aria-pressed={overview}
          aria-expanded={overview}
          onClick={() => setOverview(!overview)}
        />
      </div>
      {allChecked && <p className="mt-4 text-sm font-bold text-brand-dark md:text-base">Every letter is checked. Keep going, or finish to see the results.</p>}
      <div className="mt-4 flex justify-center gap-3">
        <IconButton icon="menu" label="Back to the options" look="soft" className="size-11! md:size-12!" onClick={toMenu} />
        <IconButton icon="flag" label="Finish and see the results" look={allChecked ? "main" : "soft"} className="size-11! md:size-12!" onClick={finish} />
      </div>
      {overview && <Overview letters={letters} marks={marks} current={index} say={say} soundOf={soundOf} onPick={jumpTo} />}
    </ActivityShell>
  );
}

const markLook = {
  none: "border-line-strong bg-white text-ink",
  right: "border-ok bg-ok-soft text-ok",
  wrong: "border-no bg-no-soft text-no",
};

interface OverviewProps {
  letters: string[];
  marks: Mark[];
  current: number;
  say: Say;
  soundOf: (letter: string) => string;
  onPick: (index: number) => void;
}

// Every letter in this session, coloured by how it was marked. Tap one to check it straight away, so a grown-up can
// quickly find the sounds a child can't say yet and go back to them.
function Overview({ letters, marks, current, say, soundOf, onPick }: OverviewProps) {
  const count = (m: Mark) => marks.filter((x) => x === m).length;
  const legend: { look: keyof typeof markLook; label: string; n: number }[] = [
    { look: "none", label: "Not checked", n: count(null) },
    { look: "right", label: "Said it", n: count(true) },
    { look: "wrong", label: "Not yet", n: count(false) },
  ];
  return (
    <section className="mt-6 rounded-2xl border-2 border-line bg-white/70 p-3 md:p-4" aria-label="All the letters in this practice">
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm md:text-base">
        {legend.map((l) => (
          <li key={l.look} className="flex items-center gap-1.5">
            <span className={`inline-block size-3.5 rounded-full border-2 ${markLook[l.look]}`} aria-hidden="true" />
            {l.label} ({l.n})
          </li>
        ))}
      </ul>
      <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(52px,1fr))] gap-2">
        {letters.map((l, i) => {
          const look = marks[i] === true ? "right" : marks[i] === false ? "wrong" : "none";
          const state = { none: "not checked", right: "said it", wrong: "not yet" }[look];
          return (
            <li key={i}>
              <button
                type="button"
                className={`grid w-full place-items-center rounded-xl border-3 py-1 leading-none transition hover:-translate-y-0.5 motion-reduce:transition-none ${markLook[look]} ${
                  i === current ? "ring-4 ring-reading-edge ring-offset-2" : ""
                }`}
                aria-label={`${l}, ${state}${i === current ? ", showing now" : ""}`}
                aria-current={i === current}
                onClick={() => onPick(i)}
              >
                <span className="text-3xl font-extrabold">{l}</span>
                {say === "sound" && <span className="mt-0.5 text-[11px] font-bold opacity-80">{soundOf(l)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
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
