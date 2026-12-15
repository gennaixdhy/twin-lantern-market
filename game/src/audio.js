// audio.js — tiny WebAudio chimes, made in code. No audio files, nothing
// fetched: a found difference rings a little bell, a wrong guess thuds,
// and clearing a scene plays a short lantern-festival arpeggio.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, length, type = "sine", volume = 0.16) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ac.currentTime + at;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

// The bell climbs a pentatonic ladder as the combo grows.
export function playFound(combo = 1) {
  const ladder = [659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const note = ladder[Math.min(combo - 1, ladder.length - 1)];
  tone(note, 0, 0.5, "sine", 0.18);
  tone(note * 2, 0.02, 0.3, "sine", 0.06);
}
export function playWrong() {
  tone(146.83, 0, 0.28, "triangle", 0.16);
  tone(110, 0.05, 0.32, "triangle", 0.12);
}
export function playHint() {
  tone(1046.5, 0, 0.35, "sine", 0.1);
  tone(1567.98, 0.12, 0.4, "sine", 0.08);
}
export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, i * 0.13, 0.7, "sine", 0.16));
}
export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.5, "triangle", 0.14));
}
