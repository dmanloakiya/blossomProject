"use client";

// The people who use the typing activity on this device, and how far each has got.
// Kept in the browser's local storage: it stays on this device only, and works offline.

import { useCallback, useEffect, useState } from "react";

export interface LevelResult {
  stars: number; // best: 1–3 means passed
  accuracy: number; // best %
  wpm: number; // best words a minute
}

export interface Typist {
  id: string;
  name: string;
  color: string; // one of TYPIST_COLORS
  levels: Record<number, LevelResult>;
}

export const TYPIST_COLORS = ["#e11d74", "#2563eb", "#16a34a", "#ea580c", "#7c3aed", "#0891b2"];

const STORAGE_KEY = "blossom.typing.v1";

interface Saved {
  typists: Typist[];
}

function load(): Typist[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Saved | null;
    return Array.isArray(saved?.typists) ? saved.typists : [];
  } catch {
    return []; // blocked or broken storage: start with nobody
  }
}

function save(typists: Typist[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ typists } satisfies Saved));
  } catch {
    // storage is full or blocked (some private windows): the activity still works, it just won't remember
  }
}

// The highest level a typist may play: one past the last level they passed in a row from level 1.
export function openLevel(typist: Typist, levelCount: number): number {
  let n = 1;
  while (n < levelCount && (typist.levels[n]?.stars ?? 0) > 0) n++;
  return n;
}

export function useTypists() {
  const [typists, setTypists] = useState<Typist[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Read after the page has loaded, so the page the server sent matches the first render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage once, after hydration
    setTypists(load());
    setLoaded(true);
  }, []);

  const update = useCallback((change: (typists: Typist[]) => Typist[]) => {
    setTypists((current) => {
      const next = change(current);
      save(next);
      return next;
    });
  }, []);

  const add = (name: string, color: string): Typist => {
    const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const typist: Typist = { id, name: name.trim(), color, levels: {} };
    update((list) => [...list, typist]);
    return typist;
  };

  const remove = (id: string) => update((list) => list.filter((t) => t.id !== id));

  // Keeps the best result for each level.
  const record = (id: string, level: number, result: LevelResult) =>
    update((list) =>
      list.map((t) => {
        if (t.id !== id) return t;
        const best = t.levels[level];
        const kept: LevelResult = best
          ? { stars: Math.max(best.stars, result.stars), accuracy: Math.max(best.accuracy, result.accuracy), wpm: Math.max(best.wpm, result.wpm) }
          : result;
        return { ...t, levels: { ...t.levels, [level]: kept } };
      }),
    );

  return { typists, loaded, add, remove, record };
}
