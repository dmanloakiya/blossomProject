// Touch typing: levels, the practice text for each level, scoring, and which finger types each key.

import { shuffle, type TypingActivity } from "./activity";

export const HOME_ROW = ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";"];

export type DrillKind = "keys" | "words" | "sentences";

export interface Level {
  n: number; // 1, 2, 3 …
  keys: string[]; // every key unlocked so far, this level's included
  fresh: string[]; // the keys this level adds
  kinds: DrillKind[];
}

const letterKeys = (keys: string[]) => keys.filter((k) => k !== " ");

// Word drills start once eight letter keys are unlocked; sentence drills once the whole home row is.
export function levelsOf(activity: TypingActivity): Level[] {
  const levels: Level[] = [];
  let keys: string[] = [];
  activity.levels.forEach((fresh, i) => {
    keys = [...keys, ...fresh];
    const kinds: DrillKind[] = ["keys"];
    if (letterKeys(keys).length >= 8) kinds.push("words");
    if (HOME_ROW.every((k) => keys.includes(k))) kinds.push("sentences");
    levels.push({ n: i + 1, keys, fresh, kinds });
  });
  return levels;
}

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

// Short groups like "fj jjf" that mostly use the new keys, mixed with the ones already learned.
function keyGroups(level: Level, count: number): string[] {
  const all = letterKeys(level.keys);
  const fresh = letterKeys(level.fresh);
  return Array.from({ length: count }, () => {
    const size = 2 + Math.floor(Math.random() * 3);
    return Array.from({ length: size }, () => (fresh.length && Math.random() < 0.6 ? pick(fresh) : pick(all))).join("");
  });
}

const fits = (text: string, keys: Set<string>) => [...text].every((c) => keys.has(c));
const usesNew = (text: string, fresh: string[]) => fresh.some((k) => k !== " " && text.includes(k));

// Up to `count` items, those with the new keys first so every level practises what it adds.
function choose(items: string[], level: Level, count: number): string[] {
  const keys = new Set(level.keys);
  const ok = shuffle(items.filter((t) => fits(t, keys)));
  return [...ok.filter((t) => usesNew(t, level.fresh)), ...ok.filter((t) => !usesNew(t, level.fresh))].slice(0, count);
}

// The text for one go at a level: a warm-up with the new keys, then words, then a sentence, as the level allows.
export function drillFor(activity: TypingActivity, level: Level): string {
  const parts: string[] = [];
  const hasWords = level.kinds.includes("words");
  parts.push(...keyGroups(level, hasWords ? 4 : 12));
  if (hasWords) parts.push(...choose(activity.words, level, level.kinds.includes("sentences") ? 5 : 9));
  if (level.kinds.includes("sentences")) {
    const sentence = choose(activity.sentences, level, 1)[0];
    if (sentence) parts.push(level.keys.includes(".") ? `${sentence}.` : sentence);
    else parts.push(...choose(activity.words, level, 4)); // no sentence fits these keys yet: more words instead
  }
  return parts.join(" ");
}

export interface Score {
  accuracy: number; // % of keys right first time
  wpm: number; // words a minute, counting five keys as a word
  stars: number; // 0 means not passed
}

export function scoreOf(total: number, mistakes: number, ms: number, pass: number): Score {
  const accuracy = Math.round(((total - mistakes) / total) * 100);
  const wpm = Math.round(total / 5 / Math.max(ms / 60000, 1 / 60));
  const stars = accuracy < pass ? 0 : accuracy >= 98 ? 3 : accuracy >= 95 ? 2 : 1;
  return { accuracy, wpm, stars };
}

// ---------- The keyboard ----------

export type Finger = "pinky" | "ring" | "middle" | "index" | "thumb";

export const KEY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
];

const fingers: Record<string, [hand: "left" | "right", Finger]> = {};
const assign = (hand: "left" | "right", finger: Finger, keys: string) => [...keys].forEach((k) => (fingers[k] = [hand, finger]));
assign("left", "pinky", "qaz");
assign("left", "ring", "wsx");
assign("left", "middle", "edc");
assign("left", "index", "rfvtgb");
assign("right", "index", "yhnujm");
assign("right", "middle", "ik,");
assign("right", "ring", "ol.");
assign("right", "pinky", "p;'/");

export const fingerOf = (key: string): Finger => (key === " " ? "thumb" : (fingers[key]?.[1] ?? "index"));

// "Left index finger", "Either thumb"
export function fingerName(key: string): string {
  if (key === " ") return "Either thumb";
  const [hand, finger] = fingers[key] ?? ["left", "index"];
  return `${hand === "left" ? "Left" : "Right"} ${finger} finger`;
}

// How a key is named on screen and for screen readers.
export const keyName = (key: string) => (key === " " ? "space" : key === ";" ? "semicolon" : key === "'" ? "apostrophe" : key === "," ? "comma" : key === "." ? "full stop" : key);
