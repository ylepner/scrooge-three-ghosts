// Everything lives in localStorage: no backend, no account.
import { DICKENS } from './vocab.js';

const KEY = 'stg_save_v1';

const fresh = () => ({
  best: 0, total: 0, coinsCollected: 0, coinsSpent: 0, plays: 0, muted: false,
  words: {},
});

let data = fresh();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) data = { ...fresh(), ...JSON.parse(raw) };
} catch (e) { /* corrupt save: start fresh */ }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode */ }
}

export const store = {
  get data() { return data; },
  save,
  reset() { data = fresh(); save(); },

  entry(word) {
    return (data.words[word] ||= { seen: 0, ok: 0, bad: 0, streak: 0, types: {} });
  },

  // Called whenever the player meets a word. `type`: 'choose' | 'catch' | 'recall' | 'book'
  answer(word, correct, type) {
    const e = this.entry(word);
    e.seen += 1;
    if (correct) {
      e.ok += 1; e.streak += 1; e.types[type] = (e.types[type] || 0) + 1;
    } else {
      e.bad += 1; e.streak = 0;
    }
    save();
  },

  // NEW / LEARNING / PRACTISING / LEARNED
  status(word) {
    const e = data.words[word];
    if (!e || e.seen === 0) return 'NEW';
    if (e.bad > 0 && e.streak < 2) return 'PRACTISING';
    if (e.streak >= 3 && Object.keys(e.types).length >= 2) return 'LEARNED';
    return 'LEARNING';
  },

  counts() {
    const c = { NEW: 0, LEARNING: 0, PRACTISING: 0, LEARNED: 0 };
    DICKENS.forEach((w) => { c[this.status(w.word)] += 1; });
    return c;
  },

  addScore(points) {
    data.total += points;
    data.plays += 1;
    if (points > data.best) data.best = points;
    save();
  },
  coin(kind) {
    if (kind === 'collect') data.coinsCollected += 1;
    else data.coinsSpent += 1;
    save();
  },
  setMuted(m) { data.muted = m; save(); },
};
