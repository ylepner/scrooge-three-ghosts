// One play-through (levels played in a row). The summary at the end of the game reads from here.
import { DICKENS } from './vocab.js';

export const session = {
  rounds: [],
  pool: null,            // the words of this game, chosen in words.js
  reset() { this.rounds = []; this.pool = null; },
  add(key, title, score, answers, gold = 0) {
    this.rounds = this.rounds.filter((r) => r.key !== key);
    this.rounds.push({ key, title, score, answers, gold });
  },
  // Map: word form -> answered correctly in that round
  answersOf(key) {
    return new Map((this.rounds.find((r) => r.key === key)?.answers || []).map((a) => [a.form, a.correct]));
  },
  // money Scrooge carries into the last round (coins left from round 1 + money earned in round 2)
  goldTotal() { return this.rounds.reduce((s, r) => s + (r.gold || 0), 0); },
  total() { return this.rounds.reduce((s, r) => s + r.score, 0); },
  // the result of the check in round 3: words remembered, and words worth another look.
  // Without that check `listed` has the words met so far, or all the words when only the bonus was played.
  recall() {
    const met = new Set(this.rounds.flatMap((r) => r.answers.map((a) => a.form)));
    const check = this.answersOf('future');
    const words = DICKENS.filter((w) => met.has(w.form));
    if (!check.size) return { remembered: [], review: [], listed: words.length ? words : DICKENS };
    return { listed: [], remembered: words.filter((w) => check.get(w.form)), review: words.filter((w) => !check.get(w.form)) };
  },
};
