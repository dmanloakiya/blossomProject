"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Baloo_2, Nunito } from "next/font/google";
import type { WordChoiceActivityContent, WordChoiceQuestion } from "@/types";
import { speechService } from "@/services/speech";
import "./WordChoiceActivity.css";

const display = Baloo_2({ subsets: ["latin"], weight: ["700", "800"], variable: "--wc-display" });
const body = Nunito({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--wc-body" });

interface Props extends WordChoiceActivityContent {
  title: string;
  instructions?: string;
}

interface Result {
  question: WordChoiceQuestion;
  chosen: string;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function Sentence({ text, filled }: { text: string; filled?: string }) {
  const [before, after] = text.split("___");
  return (
    <p className="wc-sentence">
      {before}
      <span className="wc-blank">
        {filled ?? (
          <>
            <span className="wc-hidden">blank</span>&nbsp;
          </>
        )}
      </span>
      {after}
    </p>
  );
}

export default function WordChoiceActivity({ title, instructions, words, questions }: Props) {
  const [round, setRound] = useState<WordChoiceQuestion[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [index, setIndex] = useState(0);
  const [listenError, setListenError] = useState(false);

  // Stop any reading when the pupil leaves the page.
  useEffect(() => () => speechService.stop(), []);

  const started = round.length > 0;
  const finished = started && index >= round.length;
  const question = round[index];
  const result: Result | undefined = results[index];
  const missed = results.filter((r) => r.chosen !== r.question.answer);
  const score = results.length - missed.length;

  const begin = (next: WordChoiceQuestion[]) => {
    speechService.stop();
    setRound(shuffle(next));
    setResults([]);
    setIndex(0);
  };

  const listen = () => {
    // Words like "know" and "no" sound the same, so don't read the answer early.
    const text = question.sentence.replace("___", result ? question.answer : " ... blank ... ");
    speechService
      .speak(text, { lang: "en-GB", rate: 0.85 })
      .catch(() => setListenError(true));
  };

  let screen;

  if (!started) {
    screen = (
      <>
        <h1>{title}</h1>
        {instructions && <p>{instructions}</p>}
        <div className="wc-tips">
          {words.map((w) => (
            <div key={w.word} className="wc-tip">
              <b>{w.word}</b>
              {w.meaning}
            </div>
          ))}
        </div>
        <button type="button" className="wc-main" onClick={() => begin(questions)}>
          Start
        </button>
      </>
    );
  } else if (finished) {
    const praise = !missed.length
      ? "You got them all!"
      : score >= round.length / 2
        ? "Good work!"
        : "Keep practising!";
    screen = (
      <>
        <h2>{praise}</h2>
        <p className="wc-score">
          {score} / {round.length}
        </p>
        {missed.length > 0 && (
          <>
            <p>Look at these again:</p>
            <ul className="wc-review">
              {missed.map(({ question: q }) => {
                const [before, after] = q.sentence.split("___");
                return (
                  <li key={q.sentence}>
                    {before}
                    <b>{q.answer}</b>
                    {after}
                  </li>
                );
              })}
            </ul>
            <button type="button" className="wc-main" onClick={() => begin(missed.map((r) => r.question))}>
              Practise these again
            </button>
          </>
        )}
        <button
          type="button"
          className={missed.length ? "wc-quiet wc-restart" : "wc-main"}
          onClick={() => {
            speechService.stop();
            setRound([]);
          }}
        >
          Start over
        </button>
      </>
    );
  } else {
    const correct = result?.chosen === question.answer;
    screen = (
      <>
        <div className="wc-petals" aria-hidden="true">
          {round.map((q, i) => {
            const r = results[i];
            const state = r ? (r.chosen === r.question.answer ? "ok" : "no") : i === index ? "now" : "";
            return <i key={q.sentence} className={state} />;
          })}
        </div>
        <p className="wc-count">
          Question {index + 1} of {round.length}
        </p>
        <Sentence text={question.sentence} filled={result ? question.answer : undefined} />
        <button type="button" className="wc-quiet" onClick={listen}>
          {listenError ? "Listening isn't available here" : "🔊 Listen"}
        </button>
        <div className="wc-choices">
          {words.map(({ word }) => {
            const state = !result ? "" : word === question.answer ? "ok" : word === result.chosen ? "no" : "";
            return (
              <button
                key={word}
                type="button"
                className={`wc-choice ${state}`}
                disabled={Boolean(result)}
                onClick={() => {
                  speechService.stop();
                  setResults([...results, { question, chosen: word }]);
                }}
              >
                {word}
              </button>
            );
          })}
        </div>
        <div aria-live="polite">
          {result && (
            <div className={`wc-feedback ${correct ? "ok" : "no"}`}>
              <strong>{correct ? "Well done!" : "Not yet"}</strong>
              The answer is “{question.answer}”: {words.find((w) => w.word === question.answer)?.meaning}.
            </div>
          )}
        </div>
        {result && (
          <button
            type="button"
            className="wc-main"
            onClick={() => {
              speechService.stop();
              setIndex(index + 1);
            }}
          >
            {index + 1 < round.length ? "Next" : "See my score"}
          </button>
        )}
      </>
    );
  }

  return (
    <div className={`wc-page ${display.variable} ${body.variable}`}>
      <div className="wc-wrap">
        <header>
          <Link href="/" className="wc-home">
            ← Home
          </Link>
          <span>🌸 Blossom</span>
        </header>
        <main className="wc-card">{screen}</main>
      </div>
    </div>
  );
}
