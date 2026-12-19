import { h, btn, overlay, closeSlot, esc } from './dom.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';

export function showMenu({ onPlay, onBook, onLevel }) {
  const m = h('div', 'menu');
  m.innerHTML = `<div class="title">Scrooge:<br/>The Three Ghosts</div>
    <div class="sub">A Christmas Vocabulary Adventure</div>`;
  const box = h('div', 'buttons');
  box.appendChild(btn('PLAY', '', onPlay));
  box.appendChild(btn('MY WORD BOOK', 'green', onBook));
  const row = h('div', 'row');
  row.appendChild(btn('LEVELS', 'ghost', () => showLevels(onLevel)));
  row.appendChild(btn('HOW TO', 'ghost', () => showHow()));
  const snd = btn('', 'ghost', () => { sfx.toggle(); store.setMuted(sfx.muted); label(); });
  const label = () => { snd.textContent = sfx.muted ? 'SOUND OFF' : 'SOUND ON'; };
  label();
  row.appendChild(snd);
  box.appendChild(row);
  const c = store.counts();
  const stats = h('div', 'stats', `Best score ${store.data.best} · Words learned ${c.LEARNED}/${12}`);
  box.appendChild(stats);
  m.appendChild(box);
  return overlay(m, { slot: 'main', dim: false });
}

export function showLevels(onLevel) {
  const c = h('div', 'card');
  c.innerHTML = '<h2>Choose a level</h2><div class="ornament">&#10043; &#10043; &#10043;</div>';
  c.appendChild(btn('1 · THE CHASE<br><small>Ghost of Christmas Past</small>', '', () => { closeSlot('levels'); onLevel('Past'); }));
  c.appendChild(btn('2 · WORD RAIN<br><small>Ghost of Christmas Present</small>', 'green', () => { closeSlot('levels'); onLevel('Present'); }));
  c.appendChild(btn('3 · MEMORY RUSH<br><small>Ghost of Christmas Yet to Come</small>', '', () => { closeSlot('levels'); onLevel('Future'); }));
  c.appendChild(btn('BACK', 'ghost', () => closeSlot('levels')));
  overlay(c, { slot: 'levels' });
}

export function showHow() {
  const c = h('div', 'card');
  c.innerHTML = `<h2>How to play</h2><div class="ornament">&#10043; &#10043; &#10043;</div>
    <p><b>Level 1:</b> Scrooge runs by himself. <b>Jump</b> over crates and barrels, grab <b>coins</b>, and <b>throw a coin</b> to slow the ghost. Now and then a word appears: pick its meaning to push the ghost back!</p>
    <p><b>Level 2:</b> Words fall like snow. <b>Catch the word</b> that matches the meaning at the top.</p>
    <p><b>Level 3:</b> A silent ghost creeps closer. Tap the right word before time runs out. No coins here!</p>
    <p><small>Keyboard: SPACE / &uarr; jump, X throw, &larr; &rarr; move.<br/>Touch: big buttons, or drag your finger.</small></p>`;
  c.appendChild(btn('GOT IT', '', () => closeSlot('how')));
  overlay(c, { slot: 'how' });
}

export function showInstructions({ kicker, title, text, onGo }) {
  const c = h('div', 'card');
  c.innerHTML = `<div class="q-label">${esc(kicker)}</div><h2>${esc(title)}</h2>
    <div class="ornament">&#10043; &#10043; &#10043;</div><p>${text}</p>`;
  c.appendChild(btn('GO!', '', () => { closeSlot('intro'); onGo(); }));
  return overlay(c, { slot: 'intro' });
}

export function showPause({ onResume, onMenu }) {
  const c = h('div', 'card');
  c.innerHTML = '<h2>Paused</h2><div class="ornament">&#10043; &#10043; &#10043;</div>';
  c.appendChild(btn('RESUME', '', () => { closeSlot('pause'); onResume(); }));
  const snd = btn('', 'ghost', () => { sfx.toggle(); store.setMuted(sfx.muted); sfx.music(true); label(); });
  const label = () => { snd.textContent = sfx.muted ? 'SOUND: OFF' : 'SOUND: ON'; };
  label();
  c.appendChild(snd);
  c.appendChild(btn('MAIN MENU', 'ghost', () => { closeSlot('pause'); onMenu(); }));
  return overlay(c, { slot: 'pause' });
}

export function showResults({ title, score, best, words, onAgain, onBook, onMenu, onNext, nextLabel }) {
  const c = h('div', 'card');
  const chips = words.map((w) => `<span class="chip ${w.correct ? 'ok' : 'no'}">${w.correct ? '&#10003;' : '&#8230;'} ${esc(w.form)}</span>`).join('');
  c.innerHTML = `<h2>${esc(title)}</h2><div class="ornament">&#10043; &#10043; &#10043;</div>
    <div class="scorebox">${score}</div>
    <div>${score >= best ? 'New best score!' : `Best: ${best}`}</div>
    <p style="margin-bottom:2px">Words in this round</p><div class="chips">${chips}</div>
    ${words.some((w) => !w.correct) ? "<p><small>Words marked with dots will come back, so you can practise them.</small></p>" : "<p><small>Well done! Every word was right.</small></p>"}`;
  if (onNext) c.appendChild(btn(nextLabel || 'NEXT LEVEL', '', () => { closeSlot('results'); onNext(); }));
  c.appendChild(btn('MY WORD BOOK', 'green', onBook));
  c.appendChild(btn('PLAY AGAIN', onNext ? 'ghost' : '', onAgain));
  c.appendChild(btn('MAIN MENU', 'ghost', onMenu));
  return overlay(c, { slot: 'results' });
}
