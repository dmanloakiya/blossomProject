"use client";

import { useEffect, useState } from "react";
import { shuffle, type SentenceBuilderActivity } from "@/lib/activity";
import { playResult } from "@/lib/sound";
import ActivityShell from "./ActivityShell";
import { Countdown, IconButton, SoundToggle, Stars } from "./parts";
import { useSpeak } from "./useSpeak";
import { button, buttonRow, feedback, heading, progressText, scoreText } from "./ui";

interface Turn {
  words: string[]; // the sentence in the right order
  order: number[]; // the mixed-up order shown to the child
}

function mix(sentence: string): Turn {
  const words = sentence.trim().split(/\s+/);
  const inOrder = words.map((_, i) => i);
  let order = shuffle(inOrder);
  // Don't show the sentence already solved.
  while (order.map((i) => words[i]).join(" ") === words.join(" ") && new Set(words).size > 1) order = shuffle(inOrder);
  return { words, order };
}

const NEXT_AFTER_MS = 3000;

const wordArea = "mt-4 flex min-h-30 flex-wrap content-center justify-center gap-2 rounded-2xl p-3 md:min-h-30 md:gap-2.5 md:p-3";
const wordButton =
  "min-h-11.5 rounded-xl border-2 border-line-strong bg-white px-3.5 py-2 text-lg font-bold text-ink transition enabled:hover:-translate-y-0.5 enabled:hover:border-brand motion-reduce:transition-none md:min-h-12 md:px-4 md:text-xl";

export default function SentenceBuilderGame({ activity }: { activity: SentenceBuilderActivity }) {
  const [level, setLevel] = useState(activity.levels[0].level);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [index, setIndex] = useState(0);
  const [built, setBuilt] = useState<number[]>([]);
  const [misses, setMisses] = useState(0); // wrong tries at this sentence
  const [firstTry, setFirstTry] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const voice = useSpeak();
  const stopVoice = voice.stop;

  const current = turns[index] as Turn | undefined;
  const full = Boolean(current) && built.length === current!.words.length;
  const solved = full && built.map((i) => current!.words[i]).join(" ") === current!.words.join(" ");

  // A solved sentence moves on by itself, like the other activities.
  useEffect(() => {
    if (!solved) return;
    const timer = setTimeout(() => {
      stopVoice();
      setIndex((i) => i + 1);
      setBuilt([]);
      setMisses(0);
    }, NEXT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [solved, index, stopVoice]);

  const corner = <SoundToggle on={soundOn} onChange={setSoundOn} />;

  const begin = () => {
    const sentences = activity.levels.find((l) => l.level === level)!.sentences;
    voice.stop();
    setTurns(shuffle(sentences).slice(0, activity.questionsPerRound).map(mix));
    setIndex(0);
    setBuilt([]);
    setMisses(0);
    setFirstTry(0);
  };

  if (!current) {
    if (!turns.length) {
      return (
        <ActivityShell corner={corner}>
          <h1 className={heading}>{activity.title}</h1>
          <p className="mt-3">{activity.instructions}</p>
          <p className="mt-3">Choose a level:</p>
          <div className="mt-3 flex justify-center gap-3 md:gap-4">
            {activity.levels.map((l) => (
              <button
                key={l.level}
                type="button"
                className={`${button.soft} text-2xl font-extrabold aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white md:text-2xl`}
                aria-label={`Level ${l.level}`}
                aria-pressed={level === l.level}
                onClick={() => setLevel(l.level)}
              >
                {l.level}
              </button>
            ))}
          </div>
          <div className={buttonRow}>
            <IconButton icon="play" label="Start" onClick={begin} />
          </div>
        </ActivityShell>
      );
    }

    return (
      <ActivityShell corner={corner}>
        <h1 className={heading}>Level {level} complete!</h1>
        <p className={scoreText}>{firstTry} / {turns.length}</p>
        <p className="mt-3">right on the first try</p>
        <div className={buttonRow}>
          <IconButton icon="again" label="Play again" onClick={begin} />
          <IconButton icon="levels" label="Choose level" look="soft" onClick={() => setTurns([])} />
        </div>
      </ActivityShell>
    );
  }

  const { words, order } = current;
  const left = order.filter((i) => !built.includes(i));

  const add = (i: number) => {
    voice.stop();
    const next = [...built, i];
    setBuilt(next);
    if (next.length !== words.length) return;
    const right = next.map((n) => words[n]).join(" ") === words.join(" ");
    if (soundOn) playResult(right);
    if (!right) setMisses(misses + 1);
    else if (!misses) setFirstTry(firstTry + 1);
  };

  // Before it is solved, the voice reads the loose words, which helps without giving the order away.
  const listen = () => voice.speak(solved ? words.join(" ") : left.map((i) => words[i]).join(", "));

  return (
    <ActivityShell corner={corner}>
      <p className={progressText}>Level {level} · Sentence {index + 1} of {turns.length}</p>
      <IconButton
        look="corner"
        icon={voice.unavailable ? "mute" : "speaker"}
        label={voice.unavailable ? "Listening isn't available" : solved ? "Listen to the sentence" : "Listen to the words"}
        disabled={voice.unavailable || (!solved && left.length === 0)}
        onClick={listen}
      />
      <div
        key={`${index}-${misses}`}
        className={`${wordArea} border-3 border-dashed ${solved ? "animate-pop border-ok bg-ok-soft" : full ? "animate-shake border-no" : "border-line-strong"} motion-reduce:animate-none`}
        aria-label="Your sentence"
      >
        {built.length === 0 && <span className="text-ink-soft">Tap the words in order</span>}
        {built.map((i) => (
          <button key={i} type="button" className={wordButton} disabled={solved} onClick={() => setBuilt(built.filter((b) => b !== i))}>
            {words[i]}
          </button>
        ))}
      </div>
      <div className={wordArea}>
        {left.map((i) => (
          <button key={i} type="button" className={wordButton} onClick={() => add(i)}>{words[i]}</button>
        ))}
      </div>
      <div className="flow-root min-h-24" aria-live="polite">
        {full && (
          <div className={solved ? feedback.ok : feedback.no}>
            <strong className="block text-[22px]">{solved ? "Well done!" : "Not yet"}</strong>
            {solved ? "✓ Your sentence is right." : "Tap a word to take it back, or clear and try again."}
          </div>
        )}
      </div>
      <div className="mt-3 flex min-h-16 justify-center md:min-h-20">
        {!solved && built.length > 0 && <IconButton icon="clear" label="Clear" look="soft" onClick={() => setBuilt([])} />}
      </div>
      <Countdown running={solved} ms={NEXT_AFTER_MS} turn={index} />
      {solved && <Stars turn={index} />}
    </ActivityShell>
  );
}
