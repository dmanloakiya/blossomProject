"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { shuffle, type SaySpellActivity, type WordItem } from "@/lib/activity";
import { soundKey, soundsOf, toBlocks, wordLevel, wordLevels, type Block } from "@/lib/phonics";
import { playResult } from "@/lib/sound";
import ActivityShell from "./ActivityShell";
import { Countdown, IconButton, pickButton, RoundEnd, SoundToggle, Stars } from "./parts";
import SoundBlocks, { ToneKey, toneLook } from "./SoundBlocks";
import SoundPicker from "./SoundPicker";
import { heardWord, useListen } from "./useListen";
import { useOnline } from "@/lib/online";
import { useSequence, type Step } from "./useSequence";
import { buttonRow, feedback, heading, listBox, progressText } from "./ui";

type Task = "say" | "spell";
type Mode = "together" | "alone"; // with a grown-up who marks each try, or alone with the microphone

interface Tile {
  id: number;
  text: string;
}

interface Round {
  id: number; // a new round gets a new id, so its screen starts fresh
  level: number;
  practice: boolean; // practising missed words, which doesn't count towards a new level
  words: WordItem[];
  tiles: Tile[][]; // the letter blocks offered for each word when spelling
}

const NEXT_AFTER_MS = 2400;
const TRIES_BEFORE_MOVING_ON = 2;
const LEVEL_UP_SCORE = 0.8; // this share of a round right moves the child up a level

// Words for a round at a level. When there are too few, the nearest levels fill in, easier ones first.
function wordsFor(pool: WordItem[], level: number, count: number): WordItem[] {
  const distance = (w: WordItem) => {
    const d = wordLevel(w.blocks) - level;
    return d === 0 ? 0 : d < 0 ? -d * 2 - 1 : d * 2;
  };
  return shuffle(pool)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, count);
}

// The word's own blocks plus two other sounds from the game, so spelling is a choice and not just tapping everything.
function tilesFor(word: WordItem, inGame: string[]): Tile[] {
  const own = toBlocks(word.blocks).map((b) => b.text);
  const others = shuffle([...new Set(inGame.map((k) => k.split(":")[0]))].filter((t) => !own.includes(t))).slice(0, 2);
  return shuffle([...own, ...others]).map((text, id) => ({ id, text }));
}

// The tutor's model: the word, each sound on its own, then the word again.
function modelSteps(w: WordItem, yourTurn: boolean): Step[] {
  const blocks = toBlocks(w.blocks);
  const steps: Step[] = [{ text: w.word, mark: "all" }];
  blocks.forEach((b, i) => b.sound && steps.push({ text: b.sound.say, mark: `b${i}` }));
  steps.push({ text: w.word, mark: "all" });
  if (yourTurn) steps.push({ text: "Your turn!", mark: null });
  return steps;
}

// Long words get smaller blocks so they stay on one line.
const wordSize = (blocks: Block[]) => (blocks.length > 4 ? "big" : "huge");

function MissedWords({ words, onHear }: { words: WordItem[]; onHear: (w: WordItem) => void }) {
  return (
    <ul className={listBox}>
      {words.map((w) => (
        <li key={w.word} className="flex justify-center">
          <button type="button" aria-label={`Hear ${w.word} again`} title="Hear it again" onClick={() => onHear(w)}>
            <SoundBlocks blocks={toBlocks(w.blocks)} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function SaySpellGame({ activity }: { activity: SaySpellActivity }) {
  const [task, setTask] = useState<Task>("say");
  const [mode, setMode] = useState<Mode>("together");
  const [chosen, setChosen] = useState(() => new Set(activity.groups.filter((g) => g.start).flatMap((g) => g.sounds.map(soundKey))));
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState<Round | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const online = useOnline();

  // Only words made entirely of sounds that are in the game.
  const pool = activity.words.filter((w) => w.blocks.every((b) => chosen.has(soundKey(b))));
  const count = (n: number) => pool.filter((w) => wordLevel(w.blocks) === n).length;
  const open = wordLevels.filter((l) => count(l.level) > 0).map((l): number => l.level);
  // The chosen level, or the nearest one these sounds have words for.
  const current = open.includes(level) ? level : (open.filter((n) => n < level).at(-1) ?? open[0] ?? 1);
  const above = (n: number) => open.find((o) => o > n) ?? null;

  const start = (words: WordItem[], at: number, practice: boolean) =>
    setRound({ id: (round?.id ?? 0) + 1, level: at, practice, words, tiles: words.map((w) => tilesFor(w, [...chosen])) });
  const newRound = (at: number) => start(wordsFor(pool, at, activity.wordsPerRound), at, false);

  const corner = <SoundToggle on={soundOn} onChange={setSoundOn} />;

  if (round) {
    const nextLevel = above(round.level);
    const shared = {
      round,
      soundOn,
      corner,
      nextLevel,
      onPractise: (words: WordItem[]) => start(words, round.level, true),
      onNew: (up: boolean) => {
        const at = up && nextLevel ? nextLevel : round.level;
        setLevel(at);
        newRound(at);
      },
      onChoose: () => setRound(null),
    };
    return task === "say" ? <SayRound key={round.id} mode={mode} {...shared} /> : <SpellRound key={round.id} {...shared} />;
  }

  return (
    <ActivityShell corner={corner}>
      <h1 className={heading}>{activity.title}</h1>
      <p className="mt-3">{activity.instructions}</p>
      <p className="mt-5 font-bold">What shall we do?</p>
      <div className="mt-3 flex justify-center gap-4">
        <IconButton look="soft" className={pickButton} icon="mic" label="Say words" aria-pressed={task === "say"} onClick={() => setTask("say")} />
        <IconButton look="soft" className={pickButton} icon="spell" label="Spell words" aria-pressed={task === "spell"} onClick={() => setTask("spell")} />
      </div>
      <p className="mt-2 text-sm text-ink-soft md:text-base">{task === "say" ? "Say words" : "Spell words with letter blocks"}</p>
      {task === "say" && (
        <>
          <p className="mt-5 font-bold">Who is playing?</p>
          <div className="mt-3 flex justify-center gap-4">
            <IconButton look="soft" className={pickButton} icon="together" label="With a grown-up" aria-pressed={mode === "together"} onClick={() => setMode("together")} />
            <IconButton look="soft" className={pickButton} icon="alone" label="On my own, with the microphone" aria-pressed={mode === "alone"} onClick={() => setMode("alone")} />
          </div>
          <p className="mt-2 text-sm text-ink-soft md:text-base">
            {mode === "together"
              ? "A grown-up taps ✓ when the word is said well."
              : online
                ? "Tap the microphone and say the word. It only listens after you tap it."
                : "The microphone needs the internet. Until you're back online, a grown-up taps ✓ instead."}
          </p>
        </>
      )}
      <div className="mt-6">
        <SoundPicker groups={activity.groups} chosen={chosen} onChange={setChosen} />
      </div>
      <p className="mt-5 text-sm font-bold md:text-base" aria-live="polite">
        {pool.length ? `${pool.length} ${pool.length === 1 ? "word uses" : "words use"} these sounds` : "No words use only these sounds yet. Add more sounds."}
      </p>
      {pool.length > 0 && (
        <>
          <p className="mt-5 font-bold">Start at level</p>
          <div className="mt-3 flex justify-center gap-2.5 md:gap-3">
            {wordLevels.map((l) => {
              const label = `Level ${l.level}: ${l.name}, ${count(l.level)} words`;
              return (
                <button key={l.level} type="button" className={`${pickButton} text-xl font-extrabold`} aria-label={label} title={label} aria-pressed={current === l.level} disabled={!count(l.level)} onClick={() => setLevel(l.level)}>
                  {l.level}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-ink-soft md:text-base">
            {wordLevels[current - 1].name} · {count(current)} {count(current) === 1 ? "word" : "words"}. Doing well moves up a level.
          </p>
        </>
      )}
      <div className={buttonRow}>
        <IconButton icon="play" label="Start" disabled={!pool.length} onClick={() => newRound(current)} />
      </div>
    </ActivityShell>
  );
}

interface RoundProps {
  round: Round;
  soundOn: boolean;
  corner: React.ReactNode;
  nextLevel: number | null; // the next level these sounds have words for
  onPractise: (words: WordItem[]) => void;
  onNew: (up: boolean) => void; // up: go to the next level
  onChoose: () => void;
}

type EndProps = Omit<RoundProps, "corner"> & { missed: WordItem[]; message: string; onHear: (w: WordItem) => void };

// The end of a round. A good round on a level that isn't the last announces the next level.
function LevelEnd({ round, soundOn, nextLevel, missed, message, onHear, onPractise, onNew, onChoose }: EndProps) {
  const { words } = round;
  const score = words.length - missed.length;
  const good = !round.practice && score / words.length >= LEVEL_UP_SCORE;
  const up = good && nextLevel ? wordLevels[nextLevel - 1] : null;
  const voice = useSequence();

  const announce = useEffectEvent(() => {
    if (!up) return;
    if (soundOn) playResult(true);
    voice.say(`Level up! ${up.name}.`);
  });
  useEffect(() => announce(), []);

  const banner = up ? (
    <div className="mb-5 animate-pop rounded-2xl border-3 border-say-edge bg-say-soft px-4 py-3 text-say motion-reduce:animate-none" role="status">
      <p className="text-sm font-extrabold tracking-wide uppercase">Level up!</p>
      <p className="text-2xl font-extrabold">Level {up.level} · {up.name}</p>
      <p className="text-sm md:text-base">{up.level === 2 ? "Longer words next." : "Trickier words next."}</p>
    </div>
  ) : good && !round.practice ? (
    <p className="mb-4 rounded-2xl bg-say-soft px-4 py-2.5 text-sm text-say md:text-base" role="status">
      Top level for these sounds. Add more sounds in the menu for harder words.
    </p>
  ) : null;

  return (
    <RoundEnd
      score={score}
      total={words.length}
      message={message}
      missed={<MissedWords words={missed} onHear={onHear} />}
      banner={banner}
      next={up ? { icon: "next", label: `Go to level ${up.level}` } : undefined}
      onPractise={() => onPractise(missed)}
      onNew={() => onNew(Boolean(up))}
      onChoose={onChoose}
    />
  );
}

// ---------- Say: hear the word modelled, say it back, then a quick check: read the word with no help ----------

type SayPhase = "learn" | "check-intro" | "check" | "done";
type Result = "yes" | "no" | "nothing" | null;

function SayRound({ round, mode, corner, ...rest }: RoundProps & { mode: Mode }) {
  const { soundOn } = rest;
  const { words } = round;
  const [phase, setPhase] = useState<SayPhase>("learn");
  const [index, setIndex] = useState(0);
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean[]>([]);
  const voice = useSequence();
  const mic = useListen();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const model = (w: WordItem, yourTurn: boolean) => {
    mic.stop();
    voice.play(modelSteps(w, yourTurn));
  };

  // Says just the word, all at once: what the speaker button does.
  const hearWord = (w: WordItem) => {
    mic.stop();
    voice.play([{ text: w.word, mark: "all" }]);
  };

  // A new word is shown in silence, so the child tries to read it first. They can tap a block to hear its sound,
  // or the speaker to hear the whole word.
  useEffect(() => () => clearTimeout(timer.current), []);

  const later = (then: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(then, ms);
  };

  const show = (i: number, inPhase: SayPhase) => {
    setIndex(i);
    setTries(0);
    setResult(null);
    setHeard(null);
    mic.stop();
    if (inPhase === "learn") voice.stop();
    else voice.say("Read this word.");
  };

  const next = () => {
    if (index + 1 < words.length) show(index + 1, phase);
    else {
      voice.stop();
      setPhase(phase === "learn" ? "check-intro" : "done");
    }
  };

  const answer = (got: Result, alternatives: string[] = []) => {
    const w = words[index];
    setHeard(alternatives[0] ?? null);
    setResult(got);
    if (got === "nothing") return;
    if (soundOn) playResult(got === "yes");
    const used = tries + 1;
    setTries(used);
    if (phase === "check") {
      if (got !== "yes" && used < TRIES_BEFORE_MOVING_ON && mode === "alone") return;
      setChecked((c) => [...c, got === "yes"]);
      later(() => {
        voice.play(modelSteps(w, false).slice(-1)); // show and say the word either way
        later(next, NEXT_AFTER_MS);
      }, 600);
      return;
    }
    if (got === "yes") later(next, NEXT_AFTER_MS);
    else later(() => model(w, true), 900); // not yet: hear it again, then try again
  };

  const listen = () => {
    voice.stop();
    setResult(null);
    const w = words[index];
    mic.listen((alts) => (alts.length ? answer(heardWord(alts, w.word, w.also) ? "yes" : "no", alts) : answer("nothing")));
  };

  if (phase === "check-intro") {
    return (
      <ActivityShell corner={corner}>
        <p className="text-6xl md:text-6xl" aria-hidden="true">🌟</p>
        <h1 className={`${heading} mt-3`}>Quick check!</h1>
        <p className="mt-3">Now read each word on your own. No listening and no colours this time.</p>
        <div className={buttonRow}>
          <IconButton icon="play" label="Start the check" onClick={() => { setPhase("check"); show(0, "check"); }} />
        </div>
      </ActivityShell>
    );
  }

  if (phase === "done") {
    const missed = words.filter((_, i) => !checked[i]);
    return (
      <ActivityShell corner={corner}>
        <LevelEnd round={round} {...rest} missed={missed} message="You said them all!" onHear={(w) => model(w, false)} />
      </ActivityShell>
    );
  }

  const w = words[index];
  const blocks = toBlocks(w.blocks);
  const learning = phase === "learn";
  const finished = result === "yes" || (!learning && checked.length > index);
  const useMic = mode === "alone" && !mic.unavailable;
  const canMoveOn = learning && !finished && tries >= TRIES_BEFORE_MOVING_ON;

  return (
    <ActivityShell corner={corner}>
      <p className={progressText}>Level {round.level} · {learning ? "Learn" : "Check"} · Word {index + 1} of {words.length}</p>
      {learning && !finished && (
        <IconButton
          look="corner"
          icon={voice.unavailable ? "mute" : "speaker"}
          label={voice.unavailable ? "Listening isn't available" : "Hear the word"}
          aria-pressed={voice.speaking}
          disabled={voice.unavailable}
          onClick={() => hearWord(w)}
        />
      )}
      <div className={`mt-4 grid min-h-24 place-items-center md:min-h-28 ${result === "yes" ? "animate-pop motion-reduce:animate-none" : ""}`} aria-live="polite">
        {learning || finished ? (
          <SoundBlocks blocks={blocks} size={wordSize(blocks)} fit mark={voice.mark} onTap={(i) => voice.say(blocks[i].sound!.say)} />
        ) : (
          <SoundBlocks blocks={blocks} size={wordSize(blocks)} fit plain />
        )}
      </div>
      {(learning || finished) && <ToneKey blocks={blocks} />}
      <div className="flow-root min-h-24" aria-live="polite">
        {result && (
          <div className={result === "yes" ? feedback.ok : feedback.no}>
            <strong className="block text-[22px]">
              {result === "yes" ? "Well done!" : result === "nothing" ? "I didn't hear you" : finished ? `It's “${w.word}”` : "Not quite"}
            </strong>
            {heard && result === "no" && <>I heard “{heard}”. </>}
            {result === "nothing" ? "Tap the microphone and say the word." : result === "no" && !finished ? (learning ? "Listen, then try again." : "Try once more.") : ""}
          </div>
        )}
        {mode === "alone" && mic.unavailable && !result && (
          <p className="mt-4 text-sm text-ink-soft md:text-base">
            {mic.offline ? "The microphone needs the internet." : "The microphone isn't available here."} Ask a grown-up to tap ✓ when you say the word.
          </p>
        )}
      </div>
      <div className="mt-3 flex min-h-16 justify-center gap-4 md:min-h-20 md:gap-6">
        {!finished && useMic && (
          <IconButton
            icon="mic"
            label={mic.listening ? "Listening…" : "Say the word"}
            className={mic.listening ? "animate-pulse-ring bg-speaking! text-ink!" : ""}
            aria-pressed={mic.listening}
            onClick={mic.listening ? () => mic.stop() : listen}
          />
        )}
        {!finished && !useMic && (
          <>
            <IconButton icon="check" label="Said it well" onClick={() => { voice.stop(); answer("yes"); }} />
            <IconButton icon={learning ? "again" : "close"} label={learning ? "Not yet: listen again" : "Not this time"} look="soft" onClick={() => { voice.stop(); answer("no"); }} />
          </>
        )}
        {canMoveOn && <IconButton icon="next" label="Move on" look="soft" onClick={next} />}
      </div>
      <Countdown running={finished} ms={learning ? NEXT_AFTER_MS : NEXT_AFTER_MS + 600} turn={index} />
      {result === "yes" && <Stars turn={index} />}
    </ActivityShell>
  );
}

// ---------- Spell: hear the word, tap its letter blocks in order ----------

function SpellRound({ round, corner, ...rest }: RoundProps) {
  const { soundOn } = rest;
  const { words } = round;
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]); // tile ids, in the order they were put in
  const [slotMisses, setSlotMisses] = useState(0); // wrong taps for the current gap
  const [wrong, setWrong] = useState<{ id: number; n: number } | null>(null); // the tile to shake
  const [clean, setClean] = useState<boolean[]>([]); // spelled with no wrong taps
  const [mistake, setMistake] = useState(false);
  const [done, setDone] = useState(false);
  const voice = useSequence();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const sayWord = (w: WordItem) => voice.play([{ text: w.word, mark: null }, { text: `Spell ${w.word}`, mark: null }]);

  const onStart = useEffectEvent(() => sayWord(words[0]));
  useEffect(() => {
    onStart();
    return () => clearTimeout(timer.current);
  }, []);

  if (done) {
    const missed = words.filter((_, i) => !clean[i]);
    return (
      <ActivityShell corner={corner}>
        <LevelEnd round={round} {...rest} missed={missed} message="You spelled them all!" onHear={(w) => voice.play(modelSteps(w, false))} />
      </ActivityShell>
    );
  }

  const w = words[index];
  const blocks = toBlocks(w.blocks);
  const tiles = round.tiles[index];
  const complete = placed.length === blocks.length;
  const needed: Block | undefined = blocks[placed.length];

  const next = () => {
    if (index + 1 < words.length) {
      setIndex(index + 1);
      setPlaced([]);
      setSlotMisses(0);
      setWrong(null);
      setMistake(false);
      sayWord(words[index + 1]);
    } else {
      voice.stop();
      setDone(true);
    }
  };

  const tap = (tile: Tile) => {
    if (!needed) return;
    if (tile.text === needed.text) {
      const now = [...placed, tile.id];
      setPlaced(now);
      setSlotMisses(0);
      if (now.length === blocks.length) {
        if (soundOn) playResult(true);
        setClean((c) => [...c, !mistake]);
        voice.play([{ text: w.word, mark: "all" }]);
        timer.current = setTimeout(next, NEXT_AFTER_MS);
      } else if (needed.sound) {
        voice.say(needed.sound.say);
      }
      return;
    }
    // Wrong block: it shakes, and the voice says the sound it makes, so the child can hear the difference.
    if (soundOn) playResult(false);
    setMistake(true);
    setSlotMisses(slotMisses + 1);
    setWrong({ id: tile.id, n: (wrong?.n ?? 0) + 1 });
    const sound = soundsOf(tile.text)[0];
    if (sound) voice.say(`That says ${sound.say}`);
  };

  // After two wrong taps, the right block glows, the way a tutor would point.
  const hintId = !complete && slotMisses >= 2 ? tiles.find((t) => !placed.includes(t.id) && t.text === needed?.text)?.id : undefined;

  return (
    <ActivityShell corner={corner}>
      <p className={progressText}>Level {round.level} · Spell · Word {index + 1} of {words.length}</p>
      {/* No picture: the word is only heard, so the button to hear it again is big and in the middle. */}
      <div className={`grid place-items-center ${complete ? "animate-pop motion-reduce:animate-none" : ""}`}>
        <IconButton
          look="soft"
          className={`size-20! md:size-22! ${voice.speaking ? "border-reading-edge! bg-reading!" : ""}`}
          icon={complete ? "check" : voice.unavailable ? "mute" : "speaker"}
          label={voice.unavailable ? "Listening isn't available" : "Hear the word again"}
          aria-pressed={voice.speaking}
          disabled={voice.unavailable || complete}
          onClick={() => voice.play(modelSteps(w, false))}
        />
      </div>

      {/* The gaps. An empty gap already shows its colour, a clue to the kind of sound that goes there. */}
      <div className="mt-5 flex flex-wrap justify-center gap-2 md:gap-3" aria-label="Your spelling">
        {blocks.map((b, i) =>
          i < placed.length ? (
            <SoundBlocks key={i} blocks={[b]} mark={voice.mark} />
          ) : (
            <span
              key={i}
              className={`inline-block h-16 min-w-14 rounded-2xl border-3 border-dashed opacity-70 md:h-16 md:min-w-14 ${toneLook[b.tone]} ${i === placed.length ? "animate-pulse-ring opacity-100 motion-reduce:animate-none" : ""}`}
              aria-label={i === placed.length ? "Next gap" : "Gap"}
            />
          ),
        )}
      </div>
      <ToneKey blocks={blocks} />

      <div className="mt-6 flex min-h-20 flex-wrap justify-center gap-2.5 md:gap-4">
        {tiles.map((t) =>
          placed.includes(t.id) ? null : (
            <button
              key={`${t.id}-${wrong?.id === t.id ? wrong.n : 0}`}
              type="button"
              className={`min-h-16 min-w-16 rounded-2xl border-3 border-line-strong bg-white px-4 text-4xl font-extrabold text-ink transition enabled:hover:-translate-y-0.5 enabled:hover:border-brand motion-reduce:animate-none motion-reduce:transition-none md:min-h-16 md:min-w-16 md:text-4xl ${
                wrong?.id === t.id ? "animate-shake" : ""
              } ${hintId === t.id ? "ring-4 ring-reading-edge ring-offset-2" : ""}`}
              aria-label={t.text}
              disabled={complete}
              onClick={() => tap(t)}
            >
              {t.text}
            </button>
          ),
        )}
      </div>

      <div className="flow-root min-h-24" aria-live="polite">
        {complete && (
          <div className={feedback.ok}>
            <strong className="block text-[22px]">Well done!</strong>
            You spelled “{w.word}”.
          </div>
        )}
      </div>
      <Countdown running={complete} ms={NEXT_AFTER_MS} turn={index} />
      {complete && <Stars turn={index} />}
    </ActivityShell>
  );
}
