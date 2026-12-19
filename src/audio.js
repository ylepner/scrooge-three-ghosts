// Tiny WebAudio synth: no audio files, game works fine muted.
let ctx = null;
let noiseBuf = null;
let muted = false;
try { muted = JSON.parse(localStorage.getItem('stg_save_v1') || '{}').muted === true; } catch (e) { /* ignore */ }

export function initAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
  } catch (e) { ctx = null; }
}

// Mobile browsers only unlock audio on a finished tap (touchend / click), not on touchstart.
// Also: iOS mutes Web Audio when the ringer switch is on silent, unless a media element is playing.
let silentEl = null;
function silentWavUrl() {
  const n = 800; // ~0.1 s of silence @8 kHz
  const buf = new ArrayBuffer(44 + n);
  const v = new DataView(buf);
  const s = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVE'); s(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  s(36, 'data'); v.setUint32(40, n, true);
  new Uint8Array(buf, 44).fill(128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

export function installAudioUnlock() {
  const unlock = () => {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      initAudio();
      if (!silentEl) {
        silentEl = new Audio(silentWavUrl());
        silentEl.loop = true;
        silentEl.setAttribute('playsinline', '');
      }
      silentEl.play().catch(() => {});
      if (ctx) {
        const b = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = b; src.connect(ctx.destination); src.start(0);
      }
    } catch (e) { /* ignore */ }
  };
  ['touchend', 'pointerup', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, { passive: true }));
}

function tone(freq, dur, type = 'square', vol = 0.06, slideTo = 0, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.1, delay = 0) {
  if (!ctx || muted) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  s.buffer = noiseBuf;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(g).connect(ctx.destination);
  s.start(t); s.stop(t + dur);
}

// Original quiet music-box loop in A minor: arpeggios over Am - F - C - E.
const CH = [
  [220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23],
  [196, 261.63, 329.63, 392], [164.81, 207.65, 246.94, 329.63],
];
let musicOn = false;
let musicTimer = 0;
let musicStep = 0;
function musicTick() {
  if (!musicOn) return;
  const chord = CH[Math.floor(musicStep / 8) % CH.length];
  const n = chord[[0, 1, 2, 3, 2, 1, 3, 1][musicStep % 8]];
  tone(n, 0.5, 'triangle', 0.035);
  if (musicStep % 8 === 0) tone(chord[0] / 2, 1.6, 'sine', 0.04);
  musicStep += 1;
  musicTimer = setTimeout(musicTick, 330);
}

const SOUNDS = {
  jump: () => tone(300, 0.14, 'square', 0.05, 640),
  coin: () => { tone(988, 0.07, 'square', 0.05); tone(1480, 0.14, 'square', 0.05, 0, 0.07); },
  throw: () => tone(500, 0.16, 'triangle', 0.08, 160),
  zap: () => { tone(900, 0.2, 'sawtooth', 0.05, 200); noise(0.12, 0.06); },
  hit: () => { noise(0.18, 0.12); tone(220, 0.2, 'sawtooth', 0.06, 70); },
  good: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'triangle', 0.07, 0, i * 0.08)),
  soft: () => { tone(330, 0.18, 'triangle', 0.06); tone(262, 0.3, 'triangle', 0.06, 0, 0.14); },
  ghost: () => tone(140, 0.6, 'sine', 0.05, 90),
  tick: () => tone(720, 0.04, 'square', 0.03),
  rumble: () => { tone(70, 0.9, 'sawtooth', 0.05, 45); noise(0.4, 0.05); },
  open: () => tone(660, 0.06, 'triangle', 0.04),
  click: () => tone(520, 0.05, 'square', 0.035),
  win: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, 0, i * 0.11)),
};

export const sfx = {
  play(name) { try { SOUNDS[name]?.(); } catch (e) { /* ignore */ } },
  get muted() { return muted; },
  toggle() { muted = !muted; if (muted) this.music(false); return muted; },
  music(on) {
    clearTimeout(musicTimer);
    musicOn = on && !muted;
    if (musicOn) musicTick();
  },
};
