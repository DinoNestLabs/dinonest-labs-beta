let audioCtx = null;

function ensureCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

export function playChime(freq = 587.33, duration = 0.55) {
  try {
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  } catch {}
}

// Actual tactile pop sound for Pop-It bubbles
export function playBubblePop(pitchBoost = 0) {
  try {
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const startFreq = 260 + pitchBoost;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 2.35, now + 0.085);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {}
}

export const DEFAULT_MUSIC_TRACKS = [
  { id: "chime_mist", title: "Gentle Valley Bell Triad", type: "synth", notes: [523.25, 659.25, 783.99] },
  { id: "chime_star", title: "Starlight Lullaby Chimes", type: "synth", notes: [440.0, 554.37, 659.25, 880.0] },
  { id: "chime_calm", title: "Warm Amber Breeze Pulse", type: "synth", notes: [392.0, 493.88, 587.33] }
];