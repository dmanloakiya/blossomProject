// Short sounds made by the phone itself, so there are no audio files to download.

let context: AudioContext | undefined;

export function playResult(correct: boolean) {
  try {
    context ??= new AudioContext();
    const audio = context;
    void audio.resume().catch(() => {});
    const notes = correct ? [523.25, 659.25, 783.99] : [392, 293.66];
    const gap = correct ? 0.09 : 0.18;
    notes.forEach((note, i) => {
      const start = audio.currentTime + i * gap;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = correct ? "sine" : "triangle"; // the "try again" sound is softer than a buzzer
      tone.frequency.value = note;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.linearRampToValueAtTime(0.16, start + 0.03);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 0.27);
    });
  } catch {
    // No sound on this device: the activity carries on without it.
  }
}

// A soft tick for each key: higher when right, a low bump when wrong. Quieter than playResult,
// because it plays on every key.
export function playKey(correct: boolean) {
  try {
    context ??= new AudioContext();
    const audio = context;
    void audio.resume().catch(() => {});
    const start = audio.currentTime;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = correct ? "sine" : "triangle";
    tone.frequency.value = correct ? 880 : 180;
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.linearRampToValueAtTime(correct ? 0.06 : 0.12, start + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + (correct ? 0.08 : 0.18));
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.2);
  } catch {
    // No sound on this device: typing carries on without it.
  }
}
