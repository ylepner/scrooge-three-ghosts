// Tiny WebAudio synth: no audio files, game works fine muted.
let ctx = null;
let noiseBuf = null;
let muted = false;
let frozen = false;      // the pause menu stopped the sound on purpose
try { muted = JSON.parse(localStorage.getItem('stg_save_v1') || '{}').muted === true; } catch (e) { /* ignore */ }

let broken = false;      // the sound did not start in time: the next tap builds it anew
let mark = null;         // [audio clock, real time] at the last tap: shows a clock that stands still

function initAudio() {
  try {
    if (!ctx) {
      const c = new (window.AudioContext || window.webkitAudioContext)();
      // a phone may interrupt the sound right after it started: wake it again without waiting for a tap
      c.onstatechange = () => { mark = null; if (c === ctx && c.state !== 'running' && !frozen && !document.hidden) setTimeout(wake, 60); };
      ctx = c;
    }
    wake();
  } catch (e) { ctx = null; }
}
function wake() {
  try { if (ctx && !frozen && ctx.state !== 'running') Promise.resolve(ctx.resume()).catch(() => {}); } catch (e) { /* ignore */ }
}

// True as soon as sound really runs (the audio clock moves, usually within 0.1 s), false when it still does not after `ms`.
async function audioReady(ms) {
  const end = performance.now() + ms;
  let c = null, from = 0;
  while (performance.now() < end) {
    if (!ctx || ctx !== c || ctx.state !== 'running') { c = ctx; from = ctx ? ctx.currentTime : 0; wake(); }
    else if (ctx.currentTime - from > 0.05) { broken = false; return true; }
    await new Promise((r) => setTimeout(r, 30));
  }
  broken = true;
  return false;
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

// Runs on every FINISHED tap (touchend / click / key): phones refuse to start audio on pointerup.
// It only repairs what is not working at the moment, so an ordinary tap costs nothing.
function heal() {
  if (frozen) return;                      // taps inside the pause menu must not wake the sound
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    const now = performance.now();
    const stuck = ctx && ctx.state === 'running' && mark && now - mark[1] > 700 && ctx.currentTime === mark[0];
    if (ctx && (broken || stuck || ctx.state === 'closed')) {
      const old = ctx;
      stopMusic(); ctx = null; voiceSrc = null; mark = null;
      try { Promise.resolve(old.close()).catch(() => {}); } catch (e) { /* ignore */ }
    }
    broken = false;
    if (!ctx) {
      initAudio();
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050); src.connect(ctx.destination); src.start(0);
      setTimeout(preloadVoices, 300);
    }
    wake();
    if (!mark || now - mark[1] > 700) mark = ctx.state === 'running' ? [ctx.currentTime, now] : null;
    if (!silentEl) {
      silentEl = new Audio(silentWavUrl());
      silentEl.loop = true;
      silentEl.setAttribute('playsinline', '');
    }
    if (silentEl.paused) Promise.resolve(silentEl.play()).catch(() => {});
  } catch (e) { /* ignore */ }
}
export function installAudioUnlock() {
  ['touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, heal, { passive: true }));
  // back from another app or tab: the phone has stopped everything
  const back = () => { if (document.hidden || frozen || !ctx) return; mark = null; wake(); if (silentEl?.paused) Promise.resolve(silentEl.play()).catch(() => {}); };
  document.addEventListener('visibilitychange', back);
  window.addEventListener('pageshow', back);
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

// Spoken pronunciation (browser speech synthesis, no audio files).
// Network voices (e.g. "Google UK English") stall the page while they load, so a local voice is preferred
// and the choice is made once, not on every word.
let chosenVoice = null;
function pickVoice() {
  if (chosenVoice) return chosenVoice;
  const voices = window.speechSynthesis?.getVoices() || [];
  if (!voices.length) return null;
  const en = voices.filter((x) => /^en/i.test(x.lang));
  const rank = (x) => (x.localService ? 0 : 10) + (/^en[-_]GB/i.test(x.lang) ? 0 : 1) + (/natural|online|google/i.test(x.name) ? 3 : 0);
  chosenVoice = en.sort((p, q) => rank(p) - rank(q))[0] || null;
  return chosenVoice;
}
try { window.speechSynthesis?.addEventListener('voiceschanged', () => { chosenVoice = null; pickVoice(); }); pickVoice(); } catch (e) { /* ignore */ }

function speak(text) {
  if (muted) return;
  try {
    const ss = window.speechSynthesis;
    if (!ss) return;
    if (ss.speaking || ss.pending) ss.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'en-GB';
    u.rate = 0.85;
    ss.speak(u);
  } catch (e) { /* ignore */ }
}

// Recorded voice: drop files named after the word (turkey.mp3, ...) into src/assets/voice/.
// They are bundled and found at build time, so there are no failed requests. A word without a file uses the browser voice.
const VOICE_URLS = {};
Object.entries(import.meta.glob('./assets/voice/*.{mp3,wav,m4a,ogg}', { eager: true, query: '?url', import: 'default' }))
  .forEach(([path, url]) => { VOICE_URLS[path.split('/').pop().replace(/\.[^.]+$/, '')] = url; });
// Voice clips are played through WebAudio (same path as the sound effects, which phones already allow),
// not through <audio> elements or speech synthesis, which iPhones restrict. Clips are decoded once and cached.
const voiceBuf = {};          // id -> AudioBuffer
const voiceJob = {};          // id -> promise while it is loading; a failed download is tried again next time
let voiceSrc = null;
function loadVoice(id) {
  if (voiceBuf[id]) return Promise.resolve(voiceBuf[id]);
  if (!VOICE_URLS[id] || !ctx) return Promise.resolve(null);
  voiceJob[id] ||= (async () => {
    try {
      const r = await fetch(VOICE_URLS[id]);
      if (!r.ok) throw new Error(r.status);
      const ab = await r.arrayBuffer();
      voiceBuf[id] = await new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej));
    } catch (e) { /* tried again next time */ }
    delete voiceJob[id];
    return voiceBuf[id] || null;
  })();
  return voiceJob[id];
}
async function preloadVoices() {
  for (const id of Object.keys(VOICE_URLS)) { await loadVoice(id); await new Promise((r) => setTimeout(r, 60)); }
}
function startVoice(buf) {
  try { voiceSrc?.stop(); } catch (e) { /* ignore */ }
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; g.gain.value = 1;
  src.connect(g).connect(ctx.destination);
  src.start(); voiceSrc = src;
}
function playVoice(word, fallback = word) {
  if (muted) return;
  const id = word.toLowerCase().replace(/\s+/g, '');
  try { const ss = window.speechSynthesis; if (ss?.speaking || ss?.pending) ss.cancel(); } catch (e) { /* ignore */ }
  if (!ctx || !VOICE_URLS[id]) { speak(fallback); return; }
  if (voiceBuf[id]) { startVoice(voiceBuf[id]); return; }
  loadVoice(id).then((buf) => (buf ? startVoice(buf) : speak(fallback)));
}

// "God Rest Ye Merry, Gentlemen" (traditional) as a music box: [note, beats], and one bass note per bar.
// In the book a boy sings it at Scrooge's keyhole and is chased away.
const NOTE = { D: 587.3, E: 659.3, F: 740, G: 784, A: 880, B: 987.8, c: 1046.5, d: 1174.7, e: 1318.5 };
const LINE = 'E E B B A G F E D E F G A';
const CAROL = [...LINE.split(' ').map((n) => [n, 1]), ['B', 3], ...LINE.split(' ').map((n) => [n, 1]), ['B', 3],
  ...'B c A B c d e B A G E F G'.split(' ').map((n) => [n, 1]), ['A', 2], ['G', 1], ['A', 1], ['B', 2], ['c', 1], ['B', 1], ['B', 1], ['A', 1], ['G', 1], ['F', 1],
  ['E', 2], ['G', 0.5], ['F', 0.5], ['E', 1], ['A', 2], ['G', 1], ['A', 1], ...'B c d e B A G F'.split(' ').map((n) => [n, 1]), ['E', 3]];
const BASS = [330, 330, 330, 247, 330, 330, 330, 247, 220, 196, 330, 294, 196, 247, 330, 294, 196, 247, 330];
const BEAT = 0.36;
let music = null;
function stopMusic() {
  if (!music) return;
  const m = music; music = null;
  clearInterval(m.timer);
  try { m.gain.setTargetAtTime(0, ctx.currentTime, 0.12); setTimeout(() => m.disconnect(), 800); } catch (e) { /* ignore */ }
}
function playCarol() {
  stopMusic();
  if (!ctx || muted) return;
  music = ctx.createGain(); music.gain.value = 1; music.connect(ctx.destination);
  const note = (f, t, len, vol, type) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(music); o.start(t); o.stop(t + len + 0.02);
  };
  // Every note with its beat, in order. Notes are handed to the audio clock just before they sound:
  // if the sound sleeps or its clock jumps, the tune goes on from the same place instead of being lost.
  const list = [];
  let beat = 0;
  CAROL.forEach(([n, b]) => {
    const at = beat, len = Math.max(0.7, b * BEAT * 1.3);
    list.push([at, (t) => { note(NOTE[n], t, len, 0.075, 'triangle'); note(NOTE[n] * 2, t, len * 0.5, 0.018, 'sine'); }]);
    beat += b;
  });
  BASS.forEach((f, k) => {
    list.push([1 + k * 4, (t) => note(f, t, 1.2, 0.05, 'triangle')]);
    if (k < BASS.length - 1) list.push([3 + k * 4, (t) => note(f * 1.5, t, 0.8, 0.025, 'triangle')]);
  });
  list.sort((a, b) => a[0] - b[0]);
  let t0 = null, k = 0;
  const me = music;
  const feed = () => {
    if (ctx.state !== 'running') { wake(); return; }
    const now = ctx.currentTime;
    if (t0 === null) t0 = now + 0.1;
    if (k < list.length && t0 + list[k][0] * BEAT < now - 0.05) t0 = now + 0.05 - list[k][0] * BEAT;
    while (k < list.length && t0 + list[k][0] * BEAT < now + 0.6) { list[k][1](Math.max(now, t0 + list[k][0] * BEAT)); k += 1; }
    if (k >= list.length) clearInterval(me.timer);
  };
  me.timer = setInterval(feed, 150);
  feed();
}

const SOUNDS = {
  chains: () => { for (let i = 0; i < 9; i++) { const d = i * 0.13 + Math.random() * 0.05; noise(0.05, 0.05, d); tone(1900 + Math.random() * 1500, 0.07, 'square', 0.018, 900, d); } tone(90, 1.2, 'sawtooth', 0.03, 60); },
  bell: () => { [[220, 0.1, 3], [440, 0.16, 2.6], [523, 0.09, 2], [660, 0.1, 1.8], [880, 0.09, 1.4], [1320, 0.04, 0.7]].forEach(([f, v, d]) => tone(f, d, 'sine', v)); noise(0.03, 0.05); },   // a church bell
  jingle: () => [1568, 1976, 2349, 1976, 2637].forEach((f, i) => tone(f, 0.1, 'sine', 0.05, 0, i * 0.06)),
  plop: () => { noise(0.08, 0.04); tone(200, 0.12, 'sine', 0.04, 110); },
  boo: () => { tone(165, 0.55, 'sawtooth', 0.075, 88); tone(170, 0.55, 'square', 0.04, 92); tone(82, 0.6, 'sine', 0.07, 60); noise(0.12, 0.04); },
  woo: () => { tone(240, 0.5, 'sine', 0.07, 520); tone(520, 0.6, 'sine', 0.06, 230, 0.4); tone(250, 0.9, 'triangle', 0.03, 300); },
  step: () => { noise(0.04, 0.035); tone(95, 0.05, 'triangle', 0.04); },
  land: () => { noise(0.07, 0.05); tone(80, 0.08, 'triangle', 0.05); },
  whoosh: () => { noise(0.5, 0.07); tone(180, 0.5, 'sine', 0.04, 900); },
  scream: () => { tone(1100, 0.55, 'sawtooth', 0.05, 380); tone(1650, 0.55, 'square', 0.025, 600); tone(880, 0.4, 'sine', 0.03, 300, 0.05); noise(0.15, 0.05); },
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
  toggle() {
    muted = !muted;
    if (music) music.gain.value = muted ? 0 : 1;      // the tune goes on silently
    if (muted) { try { window.speechSynthesis?.cancel(); } catch (e) { /* ignore */ } }
    return muted;
  },
  carol: playCarol,
  ready: audioReady,
  stopMusic,
  speak,
  voice: playVoice,
  // Pause menu: freeze every sound (synth, recorded voice, speech) and thaw it on resume.
  freeze(on) {
    try {
      frozen = on;
      if (on) { ctx?.suspend(); window.speechSynthesis?.pause(); }
      else { ctx?.resume(); window.speechSynthesis?.resume(); }
    } catch (e) { /* ignore */ }
  },
  resume: wake,
  heal,
};
