import { DICKENS } from './vocab.js';
import { store } from './storage.js';

// Words for a round: words that need practice first, then new ones, then the rest.
export function chooseWords(n, { sortEasyFirst = true } = {}) {
  const rank = { PRACTISING: 0, NEW: 1, LEARNING: 2, LEARNED: 3 };
  const list = DICKENS.map((w) => ({ w, k: rank[store.status(w.word)] + Math.random() * 0.9 }))
    .sort((a, b) => a.k - b.k).slice(0, n).map((x) => x.w);
  return sortEasyFirst ? list.sort((a, b) => a.level - b.level) : list;
}

// Words for the memory round: words already met come first (mistakes before the rest).
// Anything missing is filled up from words not met yet, so the round also works when played directly.
export function chooseForRecall(n) {
  const rank = { PRACTISING: 0, LEARNING: 1, LEARNED: 1.4, NEW: 2.5 };
  const list = DICKENS.map((w) => ({ w, k: rank[store.status(w.word)] + Math.random() * 0.9 }))
    .sort((a, b) => a.k - b.k).slice(0, n).map((x) => x.w);
  return list.sort(() => Math.random() - 0.5);
}

// Wrong answers for a falling-word round: never a word from the same meaning group
// (greedy / grasping / covetous would be unfair to tell apart).
export function distractors(entry, n, preferMet = false) {
  const pool = DICKENS.filter((w) => w.word !== entry.word && !(entry.group && w.group === entry.group));
  return pool.sort((a, b) => (preferMet ? (store.status(b.word) !== 'NEW') - (store.status(a.word) !== 'NEW') : 0) || Math.random() - 0.5).slice(0, n);
}
