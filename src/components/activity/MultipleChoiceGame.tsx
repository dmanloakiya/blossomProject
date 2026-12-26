"use client";

import { Fragment, useEffect, useState } from "react";
import { shuffle, type MultipleChoice, type Question } from "@/lib/activity";
import { playResult } from "@/lib/sound";
import ActivityShell from "./ActivityShell";
import { Countdown, IconButton, SoundToggle, Stars } from "./parts";
import { useReadAlong } from "./useReadAlong";
import { buttonRow, feedback, heading, listBox, progressText, readingWord, scoreText } from "./ui";

interface Turn {
  question: Question;
  choices: string[];
}

function choicesFor(activity: MultipleChoice, q: Question): string[] {
  const all = q.choices ?? activity.choices ?? [];
  if (!activity.choicesShown) return shuffle(all);
  const others = shuffle(all.filter((c) => c !== q.answer)).slice(0, activity.choicesShown - 1);
  return shuffle([q.answer, ...others]);
}

function pickRound(activity: MultipleChoice): Question[] {
  const { questions, questionsPerRound, mix } = activity;
  if (!mix) return shuffle(questions).slice(0, questionsPerRound);
  const first = shuffle(questions.filter((q) => q.answer === mix.answer)).slice(0, mix.count);
  const rest = shuffle(questions.filter((q) => q.answer !== mix.answer)).slice(0, questionsPerRound - first.length);
  return shuffle([...first, ...rest]);
}

// How long the answer stays on screen before the next question. Longer when there is a meaning to read.
const NEXT_AFTER_MS = 3000;
const NEXT_AFTER_WITH_MEANING_MS = 5000;

const fill = (prompt: string, word: string) => prompt.replace("___", word);

const choiceLook = {
  idle: "border-line bg-white text-ink enabled:hover:border-line-strong enabled:hover:-translate-y-0.5",
  reading: "border-reading-edge bg-reading text-ink shadow-[0_0_0_4px_var(--color-reading-edge)]",
  ok: "border-ok bg-ok-soft text-ok",
  no: "border-no bg-no-soft text-no",
};

export default function MultipleChoiceGame({ activity }: { activity: MultipleChoice }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const reader = useReadAlong();
  const stopReading = reader.stop;

  const meaningOf = (answer: string) =>
    activity.help?.find((h) => h.term.toLowerCase() === answer.toLowerCase())?.meaning;

  const current = turns[index] as Turn | undefined;
  const chosen: string | undefined = picked[index];
  const waitMs = current && meaningOf(current.question.answer) ? NEXT_AFTER_WITH_MEANING_MS : NEXT_AFTER_MS;

  // Each question moves on by itself after the answer has been shown.
  useEffect(() => {
    if (chosen === undefined) return;
    const timer = setTimeout(() => {
      stopReading();
      setIndex((i) => i + 1);
    }, waitMs);
    return () => clearTimeout(timer);
  }, [chosen, index, waitMs, stopReading]);

  const corner = <SoundToggle on={soundOn} onChange={setSoundOn} />;

  const begin = (questions: Question[]) => {
    reader.stop();
    setTurns(questions.map((question) => ({ question, choices: choicesFor(activity, question) })));
    setPicked([]);
    setIndex(0);
  };

  if (!current) {
    if (!turns.length) {
      return (
        <ActivityShell corner={corner}>
          <h1 className={heading}>{activity.title}</h1>
          <p className="mt-3">{activity.instructions}</p>
          {activity.help && (
            <ul className={listBox}>
              {activity.help.map((h) => (
                <li key={h.term}><b>{h.term}</b>: {h.meaning}</li>
              ))}
            </ul>
          )}
          {activity.note && (
            <ul className={listBox}>
              {activity.note.map((line) => <li key={line}>{line}</li>)}
            </ul>
          )}
          <div className={buttonRow}>
            <IconButton icon="play" label="Start" onClick={() => begin(pickRound(activity))} />
          </div>
        </ActivityShell>
      );
    }

    const missed = turns.filter((t, i) => picked[i] !== t.question.answer);
    const score = turns.length - missed.length;
    return (
      <ActivityShell corner={corner}>
        <h1 className={heading}>{!missed.length ? "You got them all!" : score >= turns.length / 2 ? "Good work!" : "Keep practising!"}</h1>
        <p className={scoreText}>{score} / {turns.length}</p>
        {missed.length > 0 && (
          <>
            <p className="mt-3">Look at these again:</p>
            <ul className={listBox}>
              {turns.map((t, i) => picked[i] !== t.question.answer && (
                <li key={t.question.id}>
                  <b>{t.question.prompt}</b>
                  <br />✗ You chose: {picked[i]}
                  <br />✓ Answer: {t.question.answer}
                </li>
              ))}
            </ul>
          </>
        )}
        <div className={buttonRow}>
          {missed.length > 0 && (
            <IconButton icon="again" label="Practise these again" onClick={() => begin(shuffle(missed.map((t) => t.question)))} />
          )}
          <IconButton icon="shuffle" label="New round" look={missed.length ? "soft" : "main"} onClick={() => begin(pickRound(activity))} />
        </div>
      </ActivityShell>
    );
  }

  const { question, choices } = current;
  const correct = chosen === question.answer;
  const words = question.prompt.split(/\s+/);
  const meaning = meaningOf(question.answer);

  return (
    <ActivityShell corner={corner}>
      <p className={progressText}>Question {index + 1} of {turns.length}</p>
      {!chosen && (
        <IconButton
          look="corner"
          icon={reader.unavailable ? "mute" : "speaker"}
          label={reader.unavailable ? "Listening isn't available" : "Listen to the question and answers"}
          aria-pressed={reader.highlight !== null}
          disabled={reader.unavailable}
          onClick={() => reader.read(words, choices)}
        />
      )}
      <p className="mt-4.5 flex min-h-[2.8em] items-center justify-center text-[26px] leading-[1.4] font-bold wrap-anywhere md:mt-5 md:text-3xl">
        {chosen ? (
          fill(question.prompt, question.answer)
        ) : (
          <span className={reader.highlight?.part === "sentence" ? readingWord : ""}>
            {words.map((word, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span className={reader.highlight?.part === "word" && reader.highlight.index === i ? readingWord : ""}>{word}</span>
              </Fragment>
            ))}
          </span>
        )}
      </p>
      {question.hint && <p className="mt-3">Hint: {question.hint}</p>}
      <div className={`mt-4.5 grid gap-2.5 md:mt-6 md:gap-3 ${choices.length === 2 || choices.length === 4 ? "grid-cols-2" : "grid-cols-[repeat(auto-fit,minmax(130px,1fr))]"}`}>
        {choices.map((choice, i) => {
          const reading = !chosen && reader.highlight?.part === "choice" && reader.highlight.index === i;
          const state = !chosen ? (reading ? "reading" : "idle") : choice === question.answer ? "ok" : choice === chosen ? "no" : "idle";
          const motion = state === "ok" ? "animate-pop" : state === "no" ? "animate-shake" : "";
          return (
            <button
              key={choice}
              type="button"
              className={`min-h-16 rounded-[18px] border-3 p-2.5 text-[19px] font-bold wrap-anywhere transition motion-reduce:animate-none motion-reduce:transition-none md:min-h-16 md:text-xl ${choiceLook[state]} ${motion}`}
              disabled={Boolean(chosen)}
              onClick={() => {
                reader.stop();
                if (soundOn) playResult(choice === question.answer);
                setPicked([...picked, choice]);
              }}
            >
              {state === "ok" ? "✓ " : state === "no" ? "✗ " : ""}{choice}
            </button>
          );
        })}
      </div>
      <div className="flow-root min-h-29" aria-live="polite">
        {chosen && (
          <div className={correct ? feedback.ok : feedback.no}>
            <strong className="block text-[22px]">{correct ? "Well done!" : "Not yet"}</strong>
            The answer is “{question.answer}”{meaning ? `: ${meaning}` : ""}.
          </div>
        )}
      </div>
      <Countdown running={Boolean(chosen)} ms={waitMs} turn={index} />
      {chosen && correct && <Stars turn={index} />}
    </ActivityShell>
  );
}
