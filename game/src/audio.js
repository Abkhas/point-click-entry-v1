// Synthesized sounds only — no audio files. Tiny blips for clicks, the lamp
// and the ship's answer. Never affects the screenshots; silent until a click.
let audioCtx = null;

/** ensureAudio — create the context on the first user gesture, never before. */
export function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

/** playTone — one soft sine blip at a frequency for a short time. */
export function playTone(freq, seconds, gainValue) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue || 0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish; a failure must never break the game.
  }
}

/** playClick — the soft tick of choosing a hotspot. */
export function playClick() {
  playTone(660, 0.08, 0.05);
}

/** playChime — the warm two-note chime when a puzzle step solves. */
export function playChime() {
  playTone(523, 0.25, 0.06);
  setTimeout(() => playTone(784, 0.35, 0.06), 120);
}

/** playSignal — the ship's answer: long, short, long. */
export function playSignal() {
  playTone(440, 0.5, 0.07);
  setTimeout(() => playTone(440, 0.2, 0.07), 600);
  setTimeout(() => playTone(440, 0.5, 0.07), 900);
}
