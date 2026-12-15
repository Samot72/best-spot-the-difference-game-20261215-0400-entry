// Tiny WebAudio synth: chime on a find, thud on a miss, arpeggio on a clear.
// No audio files, nothing loaded; the context starts on the first input.
let ctx = null;
let muted = false;

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const c = ensure();
  if (!c || muted) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = c.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function soundFind(combo) {
  const base = 660 + Math.min(combo, 8) * 55;
  tone(base, 0, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.28, 'sine', 0.13);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.08);
}
export function soundMiss() { tone(150, 0, 0.18, 'square', 0.05); tone(110, 0.05, 0.22, 'square', 0.04); }
export function soundHint() { tone(880, 0, 0.16, 'triangle', 0.1); tone(1174, 0.1, 0.22, 'triangle', 0.09); }
export function soundClear() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.13));
}
export function soundClick() { tone(440, 0, 0.08, 'sine', 0.06); }
