// src/types/index.ts

/** Basic shape every service must follow */
export interface BlossomService {
  /** Unique name of the service (e.g. "speech", "dictionary") */
  name: string;

  /** Optional setup that runs once when the service is first used */
  init?: () => void | Promise<void>;
}

/** The registry itself */
export interface ServiceRegistry {
  register<T extends BlossomService>(service: T): void;
  get<T extends BlossomService>(name: string): T | undefined;
  has(name: string): boolean;
  list(): string[];
}

/** Options for speaking text */
export interface SpeakOptions {
  rate?: number;   // 0.5 – 2 (default 1)
  pitch?: number;  // 0 – 2 (default 1)
  lang?: string;   // e.g. "en-US"
  /** Called every time a new word starts being spoken */
  onWord?: (word: string, index: number) => void;
  /** Called when speaking finishes */
  onEnd?: () => void;
}

export interface SpeechService extends BlossomService {
  name: "speech";
  speak(text: string, options?: SpeakOptions): Promise<void>;
  stop(): void;
  isSpeaking(): boolean;
}

/** One dictionary entry */
export interface DictionaryEntry {
  word: string;
  definition: string;       // very short & simple
  example?: string;         // optional short sentence
}

export interface DictionaryService extends BlossomService {
  name: "dictionary";
  lookup(word: string): DictionaryEntry | null;
  has(word: string): boolean;
  /** Return all words (useful later for games) */
  getAllWords(): string[];
}

/** All activity types we support (we will add more later) */
export type ActivityType = "flashcard" | "word-choice" | "presentation" | "quiz" | "sentence-builder";

/** One flashcard */
export interface Flashcard {
  id: string;
  front: string;           // what the child sees first
  back: string;            // revealed side
  question?: string;       // optional question after reveal
  answer?: string;         // expected answer (simple for now)
  image?: string;          // optional image path
}

/** A whole flashcard activity (a pack of cards) */
export interface FlashcardActivityContent {
  cards: Flashcard[];
}

/** One "fill the blank" question. Use ___ to mark the blank in the sentence. */
export interface WordChoiceQuestion {
  sentence: string;
  answer: string;          // must match one of the words below
}

/** A "choose the word" activity, e.g. Know or No? */
export interface WordChoiceActivityContent {
  words: { word: string; meaning: string }[];
  questions: WordChoiceQuestion[];
}

/** Generic activity definition */
interface BaseActivity {
  id: string;
  title: string;
  description?: string;
}

export type Activity = BaseActivity &
  (
    | { type: "word-choice"; content: WordChoiceActivityContent }
    | {
        type: Exclude<ActivityType, "word-choice">;
        content: FlashcardActivityContent;
      }
  );

export type ReactionType = "celebrate" | "encourage" | "gentleError";

export interface ReactionService extends BlossomService {
  name: "reaction";
  celebrate(message?: string): void;
  encourage(message?: string): void;
  gentleError(message?: string): void;
  /** Subscribe to reactions (used by the UI layer) */
  onReaction(callback: (type: ReactionType, message?: string) => void): () => void;
}

export interface PictureService extends BlossomService {
  name: "picture";
  /** Register that an image is required */
  require(path: string, label?: string): void;
  /** Get a usable image source (real path or placeholder) */
  getSrc(path: string): string;
  /** List all missing images */
  getMissing(): { path: string; label?: string }[];
  /** Check if an image is missing */
  isMissing(path: string): boolean;
}