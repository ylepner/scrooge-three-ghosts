// Everything lives in localStorage: no backend, no account.

const KEY = 'stg_save_v1';

const fresh = () => ({
  finished: false, bestGame: 0, bests: {}, coinsCollected: 0, coinsSpent: 0, joySeen: [], muted: false,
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

  // Best results: one per round (rounds have different scales) and one for a whole game.
  bestOf(round) { return data.bests[round] || 0; },
  addRound(round, points) { data.bests[round] = Math.max(this.bestOf(round), points); save(); },
  // After one finished game the menu offers every round separately. (Saves made before this flag existed have a best game.)
  get finishedOnce() { return data.finished || data.bestGame > 0; },
  addGame(points) { data.finished = true; data.bestGame = Math.max(data.bestGame, points); save(); },
  coin(kind) {
    if (kind === 'collect') data.coinsCollected += 1;
    else data.coinsSpent += 1;
    save();
  },
  // Bonus words already shown, the latest last: the next game starts with the ones not seen for the longest time.
  sawJoy(word) { data.joySeen = [...data.joySeen.filter((w) => w !== word), word]; save(); },
  setMuted(m) { data.muted = m; save(); },
};
