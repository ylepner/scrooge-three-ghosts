import { DICKENS } from './vocab.js';
import { session } from './session.js';
import { GAME_WORDS } from './config.js';

// How words travel through one game: rounds 1 and 2 introduce them, round 3 checks exactly those words.
const mix = (a) => a.map((w) => [Math.random(), w]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const easyFirst = (a) => a.sort((p, q) => p.level - q.level);

// The words of this game (a new random set per game once the vocabulary is bigger than GAME_WORDS).
function gameWords() {
  if (!session.pool) session.pool = mix(DICKENS).slice(0, GAME_WORDS);
  return session.pool;
}

// Round 1 tells about the old Scrooge, round 2 about the change in him.
const themed = (words, round) => words.sort((a, b) => (a.round === round ? 0 : 1) - (b.round === round ? 0 : 1));
export const wordsForRound1 = (n) => easyFirst(themed(mix(gameWords()), 1).slice(0, n));

// First the words of this round, then the ones missed in round 1, then the ones answered wrong, then the rest.
export function wordsForRound2(n) {
  const past = session.answersOf('past');
  const rank = (w) => (w.round === 2 ? -1 : !past.has(w.form) ? 0 : past.get(w.form) ? 2 : 1);
  return easyFirst(mix(gameWords()).sort((a, b) => rank(a) - rank(b)).slice(0, n));
}

// The check: every word met in rounds 1 and 2 (all words when round 3 is started on its own).
export function wordsForRound3() {
  const past = session.answersOf('past'), present = session.answersOf('present');
  const met = gameWords().filter((w) => past.has(w.form) || present.has(w.form));
  return mix(met.length ? met : gameWords());
}

// Wrong answers: never a word from the same meaning group
// (stingy / covetous would be unfair to tell apart).
export function distractors(entry, n) {
  return mix(DICKENS.filter((w) => w.word !== entry.word && !(entry.group && w.group === entry.group))).slice(0, n);
}
