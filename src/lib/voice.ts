// Chooses the device voice Blossom reads with, and makes the things for it to say.

let chosen: SpeechSynthesisVoice | undefined;
let chosenFrom = ""; // the voice count when one was chosen; the list can fill in later

// Best first: British English, then any English; natural-sounding voices before robotic ones.
function score(v: SpeechSynthesisVoice): number {
  let s = 0;
  if (/^en[-_]gb/i.test(v.lang)) s += 4;
  if (/natural|neural|enhanced|premium/i.test(v.name)) s += 3;
  if (/google|siri|samantha|daniel|sonia|libby/i.test(v.name)) s += 1;
  return s;
}

// Voices stored on the device are used whenever there are any. Online voices, like Edge's "Natural" ones or
// Chrome's "Google" ones, are read out by a server: every tap waits for it, and with no connection they stay silent.
export function englishVoice(): SpeechSynthesisVoice | undefined {
  const all = window.speechSynthesis?.getVoices() ?? [];
  const key = `${all.length}`;
  if (key !== chosenFrom) {
    chosenFrom = key;
    const english = all.filter((v) => /^en([-_]|$)/i.test(v.lang));
    const onDevice = english.filter((v) => v.localService);
    chosen = (onDevice.length ? onDevice : english).sort((a, b) => score(b) - score(a))[0];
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

// Computer voices load the first time they speak, which can take a few seconds. So on a computer, the first click
// anywhere says nothing, very quietly, to load the voice before it is needed. Not on phones and tablets: an iPhone
// only lets speech start straight from a tap, and a sound still warming up would make the real one wait.
if (typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches) {
  const synth = window.speechSynthesis;
  synth?.getVoices(); // starts loading the list of voices
  const warmUp = () => {
    if (!synth || synth.speaking || synth.pending) return;
    // Warm up the voice Blossom will use, so wait for the list of voices if it isn't ready yet.
    if (!synth.getVoices().length) {
      synth.addEventListener("voiceschanged", warmUp, { once: true });
      return;
    }
    const u = utterance(" ", 1);
    u.volume = 0;
    synth.speak(u);
  };
  window.addEventListener("pointerdown", warmUp, { once: true, capture: true });
}
