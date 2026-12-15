// audio.js — tiny procedural sound effects, no audio files.
// A soft marimba-ish blip for a find, a low buzz for a miss, sparkles for
// a hint and a little fanfare for finishing a scene.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
export function unlockAudio() { ensureContext(); }

export function playFind(streak = 1) {
  const base = 660 * Math.pow(1.059, Math.min(streak - 1, 7));
  tone(base, 0, 0.22, "triangle", 0.2);
  tone(base * 1.5, 0.07, 0.26, "triangle", 0.18);
  tone(base * 2, 0.14, 0.32, "sine", 0.12);
}
export function playMiss() {
  tone(160, 0, 0.24, "sawtooth", 0.07);
  tone(118, 0.05, 0.28, "sawtooth", 0.06);
}
export function playHint() {
  [880, 1174, 1568].forEach((f, i) => tone(f, i * 0.09, 0.3, "sine", 0.11));
}
export function playTick() { tone(1046, 0, 0.07, "square", 0.045); }
export function playWin() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
    tone(f, i * 0.13, 0.42, "triangle", 0.18));
}
export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.4, "triangle", 0.14));
}
export function playClick() { tone(740, 0, 0.08, "triangle", 0.08); }
