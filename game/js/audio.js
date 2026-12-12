// EMBERDECK sound: tiny WebAudio synth, no files. Card snaps, hits,
// block clanks and a low forge hum. Starts on first user gesture.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx || typeof window === "undefined" || !window.AudioContext) return;
  try {
    ctx = new window.AudioContext();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export const sfx = {
  card: () => { tone(620, 0.09, "triangle", 0.06, 260); },
  hit: () => { tone(160, 0.16, "sawtooth", 0.09, -90); },
  block: () => { tone(320, 0.12, "square", 0.05, -60); },
  hurt: () => { tone(220, 0.2, "sawtooth", 0.08, -120); },
  gold: () => { tone(980, 0.1, "sine", 0.06); setTimeout(() => tone(1320, 0.14, "sine", 0.06), 70); },
  relic: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.07), i * 90)); },
  win: () => { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.08), i * 120)); },
  lose: () => { [330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36, "triangle", 0.08), i * 160)); },
  turn: () => { tone(440, 0.08, "sine", 0.04); },
};
