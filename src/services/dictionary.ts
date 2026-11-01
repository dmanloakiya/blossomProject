// src/services/dictionary.ts

import type { DictionaryService, DictionaryEntry } from "@/types";
import dictionaryData from "@/content/english/dictionary.json";

type DictionaryMap = Record<string, DictionaryEntry>;

const data = dictionaryData as DictionaryMap;

export const dictionaryService: DictionaryService = {
  name: "dictionary",

  init() {
    console.log(`[Blossom] Dictionary loaded with ${Object.keys(data).length} words`);
  },

  lookup(word: string): DictionaryEntry | null {
    if (!word) return null;

    // Normalize: lowercase + remove punctuation
    const clean = word.toLowerCase().replace(/[.,!?;:'"]/g, "");

    return data[clean] ?? null;
  },

  has(word: string): boolean {
    return this.lookup(word) !== null;
  },

  getAllWords(): string[] {
    return Object.keys(data);
  },
};