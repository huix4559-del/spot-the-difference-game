// Tiny WebAudio synth: chimes, buzzes and a gentle music-box loop.
// No audio files, nothing fetched; everything is oscillators and envelopes.
let ctx = null, master = null, musicTimer = null, muted = false, step = 0;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}

export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', vol = 0.22, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  found(combo = 0) {                       // rising music-box arpeggio
    const base = 659.25 * Math.pow(2, Math.min(combo, 6) / 12);
    tone(base, 0, 0.35, 'triangle', 0.26);
    tone(base * 1.25, 0.07, 0.35, 'triangle', 0.22);
    tone(base * 1.5, 0.14, 0.5, 'sine', 0.24);
    tone(base * 2, 0.14, 0.4, 'sine', 0.08);
  },
  wrong() { tone(196, 0, 0.28, 'sawtooth', 0.10, 147); tone(185, 0.02, 0.28, 'square', 0.05, 139); },
  hint() { tone(1046.5, 0, 0.5, 'sine', 0.16); tone(1568, 0.12, 0.6, 'sine', 0.12); },
  click() { tone(880, 0, 0.08, 'triangle', 0.10); },
  levelClear() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.22)); },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => tone(f, i * 0.14, 0.7, 'triangle', 0.22));
    [261.63, 329.63, 392].forEach((f) => tone(f, 0, 1.6, 'sine', 0.10));
  },
  fail() { [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.18)); },
  tick() { tone(1174.7, 0, 0.07, 'sine', 0.10); },
};

// A slow music-box waltz in C major, quiet enough to think over.
const MELODY = [523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 0, 523.25, 493.88, 0, 587.33,
  659.25, 0, 0, 440, 0, 523.25, 659.25, 0, 587.33, 523.25, 0, 0];
const BASS = [130.81, 196, 146.83, 196, 164.81, 196, 146.83, 196];

export function startMusic() {
  if (!ctx || musicTimer) return;
  const tick = () => {
    if (!muted) {
      const note = MELODY[step % MELODY.length];
      if (note) { tone(note, 0, 1.1, 'sine', 0.055); tone(note * 2, 0, 0.5, 'sine', 0.016); }
      if (step % 3 === 0) tone(BASS[(step / 3 | 0) % BASS.length], 0, 1.4, 'triangle', 0.045);
    }
    step++;
  };
  tick();
  musicTimer = setInterval(tick, 460);
}
