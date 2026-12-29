"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { TypingActivity } from "@/lib/activity";
import { playKey, playResult } from "@/lib/sound";
import { drillFor, fingerName, keyName, levelsOf, scoreOf, type Level, type Score } from "@/lib/typing";
import { openLevel, TYPIST_COLORS, useTypists, type Typist } from "@/lib/typists";
import ActivityShell from "./ActivityShell";
import { IconButton, SoundToggle, Stars } from "./parts";
import { Avatar, KeyboardMap, SphereQueue, StarRow } from "./TypingParts";
import { buttonRow, heading, progressText } from "./ui";

// How the last go went, shown at the top of the level map.
interface LastGo {
  level: number;
  score: Score;
  unlocked: number | null; // the level this go unlocked, if any
}

type Screen =
  | { kind: "who" }
  | { kind: "levels"; last?: LastGo }
  | { kind: "drill"; level: number; round: number }; // a new round gets new text

const FINISH_PAUSE_MS = 600; // let the last sphere settle before going back to the levels

export default function TypingGame({ activity }: { activity: TypingActivity }) {
  const levels = useMemo(() => levelsOf(activity), [activity]);
  const { typists, loaded, add, remove, record } = useTypists();
  const [typistId, setTypistId] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>({ kind: "who" });
  const [soundOn, setSoundOn] = useState(true);

  const corner = <SoundToggle on={soundOn} onChange={setSoundOn} />;
  const typist = typists.find((t) => t.id === typistId);

  if (!typist || screen.kind === "who") {
    return (
      <ActivityShell corner={corner}>
        <WhoIsTyping
          typists={typists}
          loaded={loaded}
          levelCount={levels.length}
          onPick={(t) => {
            setTypistId(t.id);
            setScreen({ kind: "levels" });
          }}
          onAdd={(name, color) => add(name, color)}
          onRemove={remove}
        />
      </ActivityShell>
    );
  }

  const play = (level: number) => setScreen({ kind: "drill", level, round: ("round" in screen ? screen.round : 0) + 1 });

  if (screen.kind === "drill") {
    const level = levels[screen.level - 1];
    return (
      <ActivityShell corner={corner}>
        <Drill
          key={screen.round}
          activity={activity}
          level={level}
          soundOn={soundOn}
          onRestart={() => play(level.n)}
          onBack={() => setScreen({ kind: "levels" })}
          onDone={(score) => {
            // Always back to the level map, never straight into the next level, so the child sees the new keys first.
            const open = openLevel(typist, levels.length);
            const unlocked = score.stars > 0 && level.n === open && open < levels.length ? open + 1 : null;
            record(typist.id, level.n, score);
            if (soundOn && score.stars) playResult(true);
            setScreen({ kind: "levels", last: { level: level.n, score, unlocked } });
          }}
        />
      </ActivityShell>
    );
  }

  return (
    <ActivityShell corner={corner}>
      <LevelMap
        typist={typist}
        levels={levels}
        instructions={activity.instructions}
        last={screen.last}
        pass={activity.passAccuracy}
        onPlay={play}
        onChangeTypist={() => setScreen({ kind: "who" })}
      />
    </ActivityShell>
  );
}

// ---------- Who is typing? ----------

const toolButton =
  "grid size-10 place-items-center rounded-full border-2 border-line-strong bg-white text-brand-dark transition hover:border-brand disabled:opacity-50 md:size-11 aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white motion-reduce:transition-none";

interface WhoProps {
  typists: Typist[];
  loaded: boolean;
  levelCount: number;
  onPick: (t: Typist) => void;
  onAdd: (name: string, color: string) => Typist;
  onRemove: (id: string) => void;
}

function WhoIsTyping({ typists, loaded, levelCount, onPick, onAdd, onRemove }: WhoProps) {
  const [mode, setMode] = useState<"add" | "remove" | null>(null);
  const [confirm, setConfirm] = useState<Typist | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState(TYPIST_COLORS[0]);

  if (!loaded) return <div className="min-h-60" />; // the saved typists are read after the page loads

  const adding = mode === "add" || typists.length === 0;
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name, color);
    setName("");
    setColor(TYPIST_COLORS[(typists.length + 1) % TYPIST_COLORS.length]);
    setMode(null);
  };

  return (
    <>
      <h1 className={heading}>Who is typing?</h1>
      {typists.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 text-left md:grid-cols-3">
          {typists.map((t) => (
            <li key={t.id} className="relative">
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-2xl border-2 border-line bg-white p-3 transition hover:-translate-y-0.5 hover:border-key-edge motion-reduce:transition-none"
                onClick={() => (mode === "remove" ? setConfirm(t) : onPick(t))}
                aria-label={mode === "remove" ? `Delete ${t.name}` : `${t.name}, level ${openLevel(t, levelCount)}`}
              >
                <Avatar name={t.name} color={t.color} />
                <span className="min-w-0">
                  <span className="block truncate font-bold text-ink">{t.name}</span>
                  <span className="block text-sm text-ink-soft">Level {openLevel(t, levelCount)}</span>
                </span>
              </button>
              {mode === "remove" && (
                <span className="pointer-events-none absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-no text-white" aria-hidden="true">
                  <Icon name="minus" size={16} />
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {confirm && (
        <div className="mt-4 rounded-2xl bg-no-soft p-4 text-no" role="alertdialog" aria-label={`Delete ${confirm.name}?`}>
          <p className="font-bold">Delete {confirm.name}?</p>
          <p className="text-sm">Their levels and stars will be lost.</p>
          <div className="mt-3 flex justify-center gap-3">
            <IconButton icon="check" label={`Yes, delete ${confirm.name}`} className="bg-no! shadow-none!" onClick={() => { onRemove(confirm.id); setConfirm(null); }} />
            <IconButton icon="close" label="No, keep them" look="soft" onClick={() => setConfirm(null)} />
          </div>
        </div>
      )}

      {adding && (
        <form className="mt-5 rounded-2xl border-2 border-key-edge bg-key-soft p-4" onSubmit={save}>
          <label className="block font-bold text-key" htmlFor="typist-name">
            {typists.length ? "New typist" : "Add the first typist"}
          </label>
          <input
            id="typist-name"
            className="mt-2 w-full rounded-xl border-2 border-key-edge bg-white px-3 py-2 text-center text-lg text-ink outline-none focus:border-key"
            value={name}
            maxLength={20}
            autoComplete="off"
            placeholder="Name"
            onChange={(e) => setName(e.target.value)}
          />
          <div className="mt-3 flex justify-center gap-2" role="radiogroup" aria-label="Colour">
            {TYPIST_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={`Colour ${TYPIST_COLORS.indexOf(c) + 1}`}
                className="size-8 rounded-full ring-offset-2 aria-checked:ring-3 aria-checked:ring-key"
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <div className="mt-4 flex justify-center gap-3">
            <IconButton type="submit" icon="check" label="Add this typist" disabled={!name.trim()} />
            {typists.length > 0 && <IconButton icon="close" label="Cancel" look="soft" onClick={() => setMode(null)} />}
          </div>
        </form>
      )}

      {typists.length > 0 && !adding && (
        <div className="mt-5 flex justify-center gap-3">
          <button type="button" className={toolButton} aria-label="Add a typist" title="Add a typist" onClick={() => { setConfirm(null); setMode("add"); }}>
            <Icon name="plus" size={21} />
          </button>
          <button
            type="button"
            className={toolButton}
            aria-pressed={mode === "remove"}
            aria-label={mode === "remove" ? "Done deleting" : "Delete typists"}
            title={mode === "remove" ? "Done deleting" : "Delete typists"}
            onClick={() => { setConfirm(null); setMode(mode === "remove" ? null : "remove"); }}
          >
            <Icon name={mode === "remove" ? "check" : "minus"} size={21} />
          </button>
        </div>
      )}
      {mode === "remove" && !confirm && <p className="mt-2 text-sm text-ink-soft md:text-base">Tap a typist to delete them.</p>}
    </>
  );
}

// ---------- Levels ----------

const kindNames = { keys: "Keys", words: "Words", sentences: "Sentences" } as const;

interface MapProps {
  typist: Typist;
  levels: Level[];
  instructions: string;
  last?: LastGo;
  pass: number;
  onPlay: (level: number) => void;
  onChangeTypist: () => void;
}

function LevelMap({ typist, levels, instructions, last, pass, onPlay, onChangeTypist }: MapProps) {
  const open = openLevel(typist, levels.length);
  return (
    <>
      <div className="flex items-center justify-center gap-3">
        <Avatar name={typist.name} color={typist.color} />
        <h1 className={`${heading} truncate`}>{typist.name}</h1>
        <IconButton look="nav" icon="together" label="Change typist" onClick={onChangeTypist} />
      </div>
      {last ? <LastGoBanner last={last} levels={levels} pass={pass} onAgain={() => onPlay(last.level)} /> : <p className="mt-3">{instructions}</p>}
      <ul className="mt-5 grid grid-cols-3 gap-2.5 md:grid-cols-5 md:gap-3">
        {levels.map((l, i) => {
          const locked = l.n > open;
          const isNew = last?.unlocked === l.n;
          const stars = typist.levels[l.n]?.stars ?? 0;
          const newKind = l.kinds.find((k) => !levels[i - 1]?.kinds.includes(k) && k !== "keys");
          const keys = l.fresh.map(keyName).join(", ");
          return (
            <li key={l.n}>
              <button
                type="button"
                disabled={locked}
                className={`grid w-full justify-items-center gap-1 rounded-2xl border-2 px-1 py-2.5 transition motion-reduce:transition-none ${
                  locked
                    ? "border-line bg-white/50 text-ink/40"
                    : `bg-white enabled:hover:-translate-y-0.5 ${l.n === open ? "border-key shadow-[0_0_0_4px_var(--color-key-soft)]" : "border-key-edge"}`
                } ${isNew ? "relative animate-pop motion-reduce:animate-none" : ""}`}
                aria-label={locked ? `Level ${l.n}, locked` : `Level ${l.n}: ${keys}${stars ? `, ${stars} stars` : ""}`}
                onClick={() => onPlay(l.n)}
              >
                {isNew && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-key px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-white uppercase">
                    New
                  </span>
                )}
                <span className={`text-2xl font-extrabold ${locked ? "" : "text-key"}`}>{l.n}</span>
                <span className="flex gap-0.5">
                  {l.fresh.map((k) => (
                    <span key={k} className="grid min-w-5 place-items-center rounded-md border border-current px-0.5 font-mono text-xs font-bold">
                      {k === " " ? "␣" : k}
                    </span>
                  ))}
                </span>
                {locked ? <Icon name="lock" size={16} /> : <StarRow stars={stars} size={14} />}
                {newKind && <span className="text-[11px] font-bold tracking-wide uppercase">{kindNames[newKind]}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// ---------- The drill ----------

interface DrillProps {
  activity: TypingActivity;
  level: Level;
  soundOn: boolean;
  onRestart: () => void;
  onBack: () => void;
  onDone: (score: Score) => void;
}

function Drill({ activity, level, soundOn, onRestart, onBack, onDone }: DrillProps) {
  const [text] = useState(() => drillFor(activity, level));
  const [index, setIndex] = useState(0);
  const [missed, setMissed] = useState<Set<number>>(() => new Set());
  const [wrong, setWrong] = useState<{ i: number; n: number } | null>(null);
  const [capsLock, setCapsLock] = useState(false);
  const started = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    e.preventDefault(); // stops space from scrolling the page
    setCapsLock(e.getModifierState?.("CapsLock") ?? false);
    if (index >= text.length) return;
    started.current ??= performance.now();
    const want = text[index];
    if (e.key === want || e.key.toLowerCase() === want) {
      if (soundOn) playKey(true);
      setWrong(null);
      const next = index + 1;
      setIndex(next);
      if (next === text.length) {
        const score = scoreOf(text.length, missed.size, performance.now() - started.current, activity.passAccuracy);
        timer.current = setTimeout(() => onDone(score), FINISH_PAUSE_MS);
      }
      return;
    }
    // A wrong key: the sphere shakes and turns red, and waits for the right key.
    if (soundOn) playKey(false);
    if (!missed.has(index)) setMissed(new Set(missed).add(index));
    setWrong({ i: index, n: (wrong?.n ?? 0) + 1 });
  });

  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  const next = text[index];
  const fresh = level.fresh.map(keyName).join(", ");

  return (
    <>
      <p className={progressText}>
        Level {level.n} · New: {fresh}
      </p>
      <IconButton look="corner" icon="again" label="Start this level again" onClick={onRestart} />

      <SphereQueue text={text} index={index} missed={missed} wrong={wrong} />

      {/* The whole line in small letters, so words and sentences can be read ahead */}
      <p className="mx-auto mt-1 max-w-120 font-mono text-sm leading-relaxed break-words text-ink-soft md:text-base" aria-label={`Type: ${text}`}>
        {[...text].map((c, i) => (
          <span key={i} className={i < index ? "text-key/40" : i === index ? "rounded bg-reading px-px text-ink underline decoration-2 underline-offset-4" : ""}>
            {c}
          </span>
        ))}
      </p>

      <div className="mx-auto mt-3 h-2 max-w-120 overflow-hidden rounded-full bg-key-soft" aria-hidden="true">
        <div className="h-full rounded-full bg-key transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${(index / text.length) * 100}%` }} />
      </div>

      <p className="mt-3 min-h-6 text-sm font-bold text-key md:text-base" aria-live="polite">
        {next !== undefined ? `${fingerName(next)} · ${keyName(next)}` : "Done!"}
      </p>
      {capsLock && <p className="mt-1 text-sm font-bold text-no">Caps Lock is on. Press it once to turn it off.</p>}
      {index === 0 && <p className="mt-1 text-sm text-ink-soft md:text-base">Use a keyboard. Rest your fingers on the home keys, then type the glowing letter.</p>}

      <KeyboardMap active={level.keys} fresh={level.fresh} next={next} />

      <div className={buttonRow}>
        <IconButton icon="levels" label="Back to the levels" look="soft" onClick={onBack} />
      </div>
    </>
  );
}

// ---------- How the last go went ----------

interface BannerProps {
  last: LastGo;
  levels: Level[];
  pass: number;
  onAgain: () => void;
}

// Shown at the top of the level map after a go. When a level is unlocked it names the new keys,
// and the child chooses when to start it.
function LastGoBanner({ last, levels, pass, onAgain }: BannerProps) {
  const { score } = last;
  const passed = score.stars > 0;
  const unlocked = last.unlocked ? levels[last.unlocked - 1] : null;
  return (
    <div className="relative mt-4 animate-pop rounded-2xl border-2 border-key-edge bg-key-soft px-4 py-3 text-key motion-reduce:animate-none" role="status">
      <StarRow stars={score.stars} size={30} />
      <p className="mt-1 text-xl font-extrabold">
        {unlocked ? `Level ${unlocked.n} unlocked!` : passed ? `Level ${last.level} passed!` : `Level ${last.level}: nearly there!`}
      </p>
      {unlocked && (
        <p className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
          New keys:
          {unlocked.fresh.map((k) => (
            <span key={k} className="grid min-w-7 place-items-center rounded-md border-2 border-key bg-white px-1 font-mono font-bold">
              {k === " " ? "␣" : k}
            </span>
          ))}
        </p>
      )}
      <p className="mt-1 text-sm md:text-base">
        {score.accuracy}% right first time · {score.wpm} words a minute
        {!passed && <span className="block">Get {pass}% right first time to pass.</span>}
        {unlocked && <span className="block">Tap level {unlocked.n} when you&apos;re ready.</span>}
      </p>
      <IconButton look="corner" icon="again" label={`Try level ${last.level} again`} onClick={onAgain} />
      {passed && <Stars turn={last.level} />}
    </div>
  );
}
