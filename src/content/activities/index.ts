import letterSounds from "./letter-sounds.json";
import saySpell from "./say-spell.json";
import toBe from "./to-be.json";
import toHave from "./to-have.json";
import thisThat from "./this-that.json";
import toDo from "./to-do.json";
import buildSentence from "./build-sentence.json";
import adjectivesAdverbs from "./adjectives-adverbs.json";
import knowNo from "./know-no.json";
import thenThan from "./then-than.json";
import describingStuff from "./describing-stuff.json";
import questionWords from "./question-words.json";
import soBecause from "./so-because.json";
import andBut from "./and-but.json";
import characterTraits from "./character-traits.json";
import partsOfSpeech from "./parts-of-speech.json";
import typing from "./typing.json";
import { checkActivity, type GameActivity } from "@/lib/activity";

// To add an activity: add its JSON file, import it above and add it to this list.
// The home page shows the cards in this order.
const files = [
  // Level 1, for children just starting: their own theme, so their cards come first.
  letterSounds,
  saySpell,
  toBe,
  toHave,
  thisThat,
  toDo,
  buildSentence,
  adjectivesAdverbs,
  knowNo,
  thenThan,
  describingStuff,
  questionWords,
  soBecause,
  andBut,
  characterTraits,
  partsOfSpeech,
  // Typing has its own theme too, and comes last.
  typing,
];

const list = files.map((file) => checkActivity(file as GameActivity));

export const gameActivities: Record<string, GameActivity> = Object.fromEntries(list.map((a) => [a.id, a]));

// The cards on the home page. Each one opens /activity/<id>.
export const catalogue = list.map((a) => ({ id: a.id, ...a.card }));
export type CatalogueEntry = (typeof catalogue)[number];
