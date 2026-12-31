// Letters, letter teams and the sounds they make.
//
// A word is written as a list of blocks, one block per sound: "cat" is ["c", "a", "t"], "ship" is ["sh", "i", "p"].
// When a letter can make more than one sound, add which one after a colon: "c:2" is the second sound of c
// (the "s" in city). ":0" means the letter is silent, like the e at the end of "cake": ["c", "a:2", "k", "e:0"].

import table from "@/content/phonics/sounds.json";

export interface Sound {
  say: string; // what the voice reads
  as?: string; // an example word
  picture?: string;
}

const sounds: Record<string, Sound[]> = Object.fromEntries(
  Object.entries(table).filter(([key]) => !key.startsWith("_")),
) as Record<string, Sound[]>;

// Phone voices read made-up words letter by letter: "sss" as "S S S", "puh" as "P U H". So every sound needs a vowel,
// and only real sound words (below) may end in h. Checked when the app is built, so a sound written the wrong way
// stops the build instead of being spelled out to a child.
const SOUND_WORDS = new Set(["ah", "eh", "uh", "oh", "ooh"]);
for (const [letters, options] of Object.entries(sounds)) {
  const bad = options.find((o) => !/[aeiouy]/i.test(o.say) || /^(.)\1+$/.test(o.say) || (/h$/i.test(o.say) && !SOUND_WORDS.has(o.say)));
  if (bad) throw new Error(`sounds.json: "${letters}" says "${bad.say}". Phone voices spell that out: write it like a word, such as "bur" or "per".`);
}

export function soundsOf(letters: string): Sound[] {
  return sounds[letters.toLowerCase()] ?? [];
}

// Which colour a block gets. Only letters with more than one sound are coloured, so the colour tells the child
// "this letter can sound different: here it makes its usual / other / third sound".
export type Tone = "plain" | "first" | "second" | "third" | "silent";

export interface Block {
  text: string;
  variant: number; // 1 = usual sound, 2 = second sound, 0 = silent
  sound?: Sound;
  tone: Tone;
}

const tones: Tone[] = ["silent", "first", "second", "third"];

export function toBlock(spec: string): Block {
  const [text, number] = spec.split(":");
  const variant = number === undefined ? 1 : Number(number);
  const options = soundsOf(text);
  return {
    text,
    variant,
    sound: variant > 0 ? options[variant - 1] : undefined,
    tone: variant === 0 ? "silent" : options.length > 1 ? tones[variant] : "plain",
  };
}

export const toBlocks = (specs: string[]) => specs.map(toBlock);

// One name per sound: "c" and "c:1" are the same sound, so both become "c".
export function soundKey(spec: string): string {
  const [text, number] = spec.split(":");
  return number === undefined || Number(number) === 1 ? text.toLowerCase() : `${text.toLowerCase()}:${Number(number)}`;
}

// What is wrong with a list of blocks, or null if nothing is. `word` is checked against the letters when given.
export function blockProblem(specs: string[], word?: string): string | null {
  if (!specs.length) return "has no blocks";
  for (const spec of specs) {
    const [text, number] = spec.split(":");
    const options = soundsOf(text);
    if (!options.length) return `"${text}" is not in the sounds list (src/content/phonics/sounds.json)`;
    if (number !== undefined) {
      const n = Number(number);
      if (!Number.isInteger(n) || n < 0 || n > options.length) return `"${spec}": ${text} only has ${options.length} sound(s)`;
    }
  }
  const letters = specs.map((s) => s.split(":")[0]).join("");
  if (word !== undefined && letters.toLowerCase() !== word.toLowerCase()) return `the blocks spell "${letters}", not "${word}"`;
  return null;
}

// How hard a word is, from 1 to 5, worked out from its blocks so new words need no level written by hand.
export const wordLevels = [
  { level: 1, name: "Short words" }, // three letters or fewer, each making its usual sound: cat
  { level: 2, name: "Longer words" }, // four or more letters, each making its usual sound: frog, pumpkin
  { level: 3, name: "Letter teams" }, // two letters making one sound: ship, rain
  { level: 4, name: "Tricky sounds" }, // a letter making its other sound, or a silent letter: city, cake
  { level: 5, name: "Long tricky words" }, // five or more blocks with teams or tricky sounds: spider, sandwich
] as const;

export function wordLevel(specs: string[]): number {
  const blocks = toBlocks(specs);
  const tricky = blocks.some((b) => b.variant !== 1);
  const teams = blocks.some((b) => b.text.length > 1);
  if ((tricky || teams) && blocks.length >= 5) return 5;
  if (tricky) return 4;
  if (teams) return 3;
  return blocks.length >= 4 ? 2 : 1;
}

// The sounds of a word, one per block, for the voice to read. Silent letters are left out.
export const soundsToSay = (blocks: Block[]) => blocks.flatMap((b) => (b.sound ? [b.sound.say] : []));
