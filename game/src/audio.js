// audio.js — procedural WebAudio bleeps for VEIL ACCORD.
// One job: tiny synthesized sounds (blip, chime, accord fanfare, alarm),
// no audio files, started only after the first user gesture.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() { ensure(); }
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when = 0) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(720, 0.07, 'triangle', 0.12); },
  fly() { tone(220, 0.25, 'sawtooth', 0.06); tone(440, 0.3, 'sine', 0.08, 0.05); },
  scan() { tone(880, 0.12, 'sine', 0.1); tone(1320, 0.18, 'sine', 0.08, 0.1); },
  discovery() { tone(523, 0.15, 'sine', 0.12); tone(659, 0.15, 'sine', 0.12, 0.1); tone(784, 0.3, 'sine', 0.12, 0.2); },
  accord() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, i * 0.12));
  },
  bad() { tone(196, 0.25, 'sawtooth', 0.08); tone(147, 0.35, 'sawtooth', 0.08, 0.12); },
  dock() { tone(330, 0.12, 'sine', 0.1); tone(494, 0.2, 'sine', 0.1, 0.09); },
};
