// One play-through (levels played in a row). The summary at the end of the game reads from here.
import { DICKENS } from './vocab.js';

export const session = {
  rounds: [],
  reset() { this.rounds = []; },
  add(key, title, score, answers, gold = 0) {
    this.rounds = this.rounds.filter((r) => r.key !== key);
    this.rounds.push({ key, title, score, answers, gold });
  },
  // money Scrooge carries into the last round (coins left from round 1 + money earned in round 2)
  goldTotal() { return this.rounds.reduce((s, r) => s + (r.gold || 0), 0); },
  total() { return this.rounds.reduce((s, r) => s + r.score, 0); },
  // every word met in this play-through, once
  words() {
    const seen = new Set();
    this.rounds.forEach((r) => r.answers.forEach((a) => seen.add(a.form)));
    return DICKENS.filter((w) => seen.has(w.form));
  },
};
