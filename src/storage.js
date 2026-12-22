// Everything lives in localStorage: no backend, no account.

const KEY = 'stg_save_v1';

const fresh = () => ({
  bestGame: 0, bests: {}, coinsCollected: 0, coinsSpent: 0, muted: false,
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
  addGame(points) { data.bestGame = Math.max(data.bestGame, points); save(); },
  coin(kind) {
    if (kind === 'collect') data.coinsCollected += 1;
    else data.coinsSpent += 1;
    save();
  },
  setMuted(m) { data.muted = m; save(); },
};
