import { session } from './session.js';
import { clearUI } from './ui/dom.js';
import { showSummary } from './ui/menus.js';
import { store } from './storage.js';

// Final screen of a play-through (total score and the words of this game).
export function openSummary(scene) {
  const best = store.data.bestGame;
  if (session.rounds.some((r) => r.key !== 'joy')) store.addGame(session.total());
  showSummary({
    best,
    total: session.total(), rounds: session.rounds, ...session.recall(),
    onAgain: () => { session.reset(); clearUI(); scene.scene.start('Past'); },
    onMenu: () => { session.reset(); clearUI(); scene.scene.start('Menu'); },
  });
}
