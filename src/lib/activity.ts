// The shape of an activity file, and checks that catch mistakes early.

import { blockProblem, soundKey } from "./phonics";

export interface Question {
  id: string;
  prompt: string; // use ___ to mark a blank
  answer: string;
  choices?: string[]; // replaces the activity's shared choices
  hint?: string;
}

// What the activity's card on the home page says. The description is also shown by the info button above the
// activity, to remind a grown-up who joins halfway what the activity is for, so keep it short and to the point.
export interface Card {
  title: string;
  description: string;
  theme?: "speaking" | "typing"; // a card in its own colour that opens a different theme
  badge?: string; // a short label on a theme card, e.g. "Level 1 · Speaking"
}

export interface MultipleChoice {
  id: string;
  type: "multiple-choice";
  area: string;
  title: string;
  card: Card;
  instructions: string;
  help?: { term: string; meaning: string }[];
  note?: string[];
  choices?: string[];
  choicesShown?: number; // show the answer plus a few of the other choices
  mix?: { answer: string; count: number }; // how many questions per round have this answer
  questionsPerRound: number;
  questions: Question[];
}

export interface SentenceBuilderActivity {
  id: string;
  type: "sentence-builder";
  area: string;
  title: string;
  card: Card;
  instructions: string;
  questionsPerRound: number;
  levels: { level: number; sentences: string[] }[];
}

// A guardian shows letters one at a time and marks whether the child says each sound.
export interface LetterSoundsActivity {
  id: string;
  type: "letter-sounds";
  area: string;
  title: string;
  card: Card;
  instructions: string;
}

// For children just starting to read. The blocks are written as src/lib/phonics.ts explains.
export interface WordItem {
  word: string;
  blocks: string[]; // one per sound, e.g. ["sh", "i", "p"]
  also?: string[]; // other words the microphone may hear that count as right
}

export interface SaySpellActivity {
  id: string;
  type: "say-spell";
  area: string;
  title: string;
  card: Card;
  instructions: string;
  wordsPerRound: number;
  // The sounds a grown-up can put in the game, in groups. Groups marked start are in the game at first.
  groups: { name: string; start?: boolean; sounds: string[] }[];
  // Only the words whose blocks are all in the game are used.
  words: WordItem[];
}

// Touch typing. Each level adds keys; drills use only the keys unlocked so far (see src/lib/typing.ts).
export interface TypingActivity {
  id: string;
  type: "typing";
  area: string;
  title: string;
  card: Card;
  instructions: string;
  passAccuracy: number; // the % of keys right first time needed to pass a level and unlock the next
  levels: string[][]; // the keys each level adds, e.g. [" ", "f", "j"], then ["d", "k"]
  words: string[]; // for word drills; a word comes up once all its letters are unlocked
  sentences: string[]; // for sentence drills, the same way
}

export type GameActivity = MultipleChoice | SentenceBuilderActivity | LetterSoundsActivity | SaySpellActivity | TypingActivity;

export function checkActivity(activity: GameActivity): GameActivity {
  const fail = (message: string): never => {
    throw new Error(`Activity "${activity.id}": ${message}`);
  };
  if (!activity.id || !activity.title || !activity.instructions) fail("missing id, title or instructions");
  if (!activity.card?.title || !activity.card.description) fail("missing card title or description");

  if (activity.type === "sentence-builder") {
    if (!activity.levels.length) fail("has no levels");
    for (const level of activity.levels) {
      if (!level.sentences.length) fail(`level ${level.level} has no sentences`);
      if (level.sentences.some((s) => s.trim().split(/\s+/).length < 2)) fail(`level ${level.level} has a sentence with fewer than two words`);
    }
    return activity;
  }

  if (activity.type === "letter-sounds") return activity;

  if (activity.type === "typing") {
    if (!activity.levels.length) fail("has no levels");
    const keys = activity.levels.flat();
    if (keys.some((k) => k.length !== 1)) fail("every key must be a single character");
    const repeated = keys.find((k, i) => keys.indexOf(k) !== i);
    if (repeated !== undefined) fail(`the key "${repeated}" is in more than one level`);
    const unlocked = new Set(keys);
    for (const text of [...activity.words, ...activity.sentences]) {
      const missing = [...text].find((c) => !unlocked.has(c));
      if (missing !== undefined) fail(`"${text}" uses "${missing}", which no level unlocks, so it could never come up`);
    }
    return activity;
  }

  if (activity.type === "say-spell") {
    if (!activity.groups.some((g) => g.start)) fail("has no starting group of sounds");
    const offered = new Set<string>();
    for (const g of activity.groups) {
      for (const spec of g.sounds) {
        const problem = blockProblem([spec]);
        if (problem) fail(`group ${g.name}: ${problem}`);
        if (offered.has(soundKey(spec))) fail(`"${spec}" is in more than one group`);
        offered.add(soundKey(spec));
      }
    }
    if (!activity.words.length) fail("has no words");
    const words = new Set<string>();
    for (const w of activity.words) {
      if (words.has(w.word)) fail(`"${w.word}" is in the list twice`);
      words.add(w.word);
    }
    for (const w of activity.words) {
      if (!w.word) fail("a word has no text");
      const problem = blockProblem(w.blocks, w.word);
      if (problem) fail(`"${w.word}": ${problem}`);
      const missing = w.blocks.find((b) => !offered.has(soundKey(b)));
      if (missing) fail(`"${w.word}" uses "${missing}", which is in no group, so the word could never come up`);
    }
    return activity;
  }

  if (!activity.questions.length) fail("has no questions");
  const ids = new Set<string>();
  for (const q of activity.questions) {
    if (!q.id || !q.prompt || !q.answer) fail("a question is missing id, prompt or answer");
    if (ids.has(q.id)) fail(`two questions have the id ${q.id}`);
    ids.add(q.id);
    const choices = q.choices ?? activity.choices ?? [];
    if (choices.length < 2) fail(`${q.id} needs at least two choices`);
    if (new Set(choices).size !== choices.length) fail(`${q.id} repeats a choice`);
    if (!choices.includes(q.answer)) fail(`${q.id}: the answer is not one of the choices`);
  }
  return activity;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
