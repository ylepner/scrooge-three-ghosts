import { session } from './session.js';
import { clearUI } from './ui/dom.js';
import { showSummary } from './ui/menus.js';
import { showWordBook } from './ui/wordbook.js';

// Final screen of a play-through (total score, words met, Word Book).
export function openSummary(scene) {
  const summary = () => showSummary({
    total: session.total(), rounds: session.rounds, words: session.words(),
    onBook: () => showWordBook({ onClose: summary }),
    onAgain: () => { session.reset(); clearUI(); scene.scene.start('Past'); },
    onMenu: () => { clearUI(); scene.scene.start('Menu'); },
  });
  summary();
}
