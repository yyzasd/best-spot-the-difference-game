// Tiny synthesised sound: no audio files, everything is an oscillator envelope.
// The context is created on the first user gesture so browsers allow it to run.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** A bright two-note chime; pitch climbs with the player's streak. */
export function playFind(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.08);
}

export function playMiss() {
  tone(196, 0, 0.2, 'triangle', 0.14);
  tone(147, 0.09, 0.28, 'triangle', 0.12);
}

export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1175, 0.1, 0.22, 'sine', 0.1);
}

export function playWin() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.15));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.4, 'triangle', 0.13));
}

export function playClick() {
  tone(740, 0, 0.08, 'sine', 0.07);
}
