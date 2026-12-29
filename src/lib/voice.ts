// Chooses the device voice Blossom reads with, and makes the things for it to say.

let chosen: SpeechSynthesisVoice | undefined;
let chosenFrom = ""; // the voice count and connection when one was chosen; the list can fill in later

// Best first: British English, then any English; natural-sounding voices before robotic ones.
function score(v: SpeechSynthesisVoice): number {
  let s = 0;
  if (/^en[-_]gb/i.test(v.lang)) s += 4;
  if (/natural|neural|enhanced|premium/i.test(v.name)) s += 3;
  if (/google|siri|samantha|daniel|sonia|libby/i.test(v.name)) s += 1;
  return s;
}

// Some voices, like Chrome's "Google" ones, are read out by a server. With no connection they stay silent,
// so offline only the voices stored on the device are used.
export function englishVoice(): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis?.getVoices() ?? [];
  const online = navigator.onLine;
  const key = `${all.length}:${online}`;
  if (key !== chosenFrom) {
    chosenFrom = key;
    const english = all.filter((v) => /^en([-_]|$)/i.test(v.lang));
    const usable = online ? english : english.filter((v) => v.localService);
    chosen = (usable.length ? usable : english).sort((a, b) => score(b) - score(a))[0];
  }
  return chosen;
}

export function utterance(text: string, rate: number): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text);
  const voice = englishVoice();
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? "en-GB";
  u.rate = rate;
  return u;
}

// Stops anything being read. Returns true if something was, because Chrome can ignore
// something new said straight after stopping, so it should wait a moment.
export function silence(): boolean {
  const synth = window.speechSynthesis;
  if (!synth || !(synth.speaking || synth.pending)) return false;
  synth.cancel();
  return true;
}

export const AFTER_SILENCE_MS = 80;
