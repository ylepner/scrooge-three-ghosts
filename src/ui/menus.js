import { h, btn, overlay, closeSlot, esc } from './dom.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';

export function showMenu({ onPlay, onLevel }) {
  const m = h('div', 'menu');
  m.innerHTML = `<div class="title">Scrooge:<br/>The Three Ghosts</div>
    <div class="sub">A Christmas Vocabulary Adventure</div>`;
  const box = h('div', 'buttons');
  box.appendChild(btn('PLAY', '', onPlay));
  // TEST shortcuts: jump straight into one round
  const test = h('div', 'row');
  [['ROUND 1', 'Past'], ['ROUND 2', 'Present'], ['ROUND 3', 'Future'], ['BONUS', 'Joy']].forEach(([label, key]) => test.appendChild(btn(label, 'green', () => onLevel(key))));
  box.appendChild(test);
  const row = h('div', 'row');
  row.appendChild(btn('HOW TO', 'ghost', () => showHow()));
  const snd = btn('', 'ghost', () => { sfx.toggle(); store.setMuted(sfx.muted); label(); });
  const label = () => { snd.textContent = sfx.muted ? 'SOUND OFF' : 'SOUND ON'; };
  label();
  row.appendChild(snd);
  box.appendChild(row);
  const stats = h('div', 'stats', `Best game ${store.data.bestGame}`);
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

export function showInstructions({ kicker, title, text, onGo, onSkip }) {
  const c = h('div', 'card');
  c.innerHTML = `<div class="q-label">${esc(kicker)}</div><h2>${esc(title)}</h2>
    <div class="ornament">&#10043; &#10043; &#10043;</div>${text ? `<p>${text}</p>` : ''}`;
  c.appendChild(btn('GO!', '', () => { closeSlot('intro'); onGo(); }));
  if (onSkip) c.appendChild(btn('SKIP BONUS', 'ghost', () => { closeSlot('intro'); onSkip(); }));
  return overlay(c, { slot: 'intro' });
}

export function showPause({ onResume, onMenu, onSkip }) {
  const c = h('div', 'card');
  c.innerHTML = '<h2>Paused</h2><div class="ornament">&#10043; &#10043; &#10043;</div>';
  c.appendChild(btn('RESUME', '', () => { closeSlot('pause'); onResume(); }));
  const snd = btn('', 'ghost', () => { sfx.toggle(); store.setMuted(sfx.muted); label(); });
  const label = () => { snd.textContent = sfx.muted ? 'SOUND: OFF' : 'SOUND: ON'; };
  label();
  c.appendChild(snd);
  if (onSkip) c.appendChild(btn('SKIP BONUS', 'ghost', () => { closeSlot('pause'); onSkip(); }));
  c.appendChild(btn('MAIN MENU', 'ghost', () => { closeSlot('pause'); onMenu(); }));
  return overlay(c, { slot: 'pause' });
}

export function showResults({ title, score, best, onAgain, onMenu, onNext, nextLabel }) {
  const c = h('div', 'card');
  c.innerHTML = `<h2>${esc(title)}</h2><div class="ornament">&#10043; &#10043; &#10043;</div>
    <div class="scorebox">${score}</div>
    <div>${score >= best ? 'New best score!' : `Best: ${best}`}</div>`;
  if (onNext) c.appendChild(btn(nextLabel || 'NEXT LEVEL', '', () => { closeSlot('results'); onNext(); }));
  c.appendChild(btn('PLAY AGAIN', onNext ? 'ghost' : '', onAgain));
  c.appendChild(btn('MAIN MENU', 'ghost', onMenu));
  return overlay(c, { slot: 'results' });
}

// One word on the final screen: tap to open its meaning, an example and the Dickens quotation.
function wordCard(w) {
  const el = h('div', 'w');
  el.innerHTML = `<button type="button" class="w-head" aria-expanded="false"><span class="w-word">${esc(w.word)}</span><span class="w-pos">${esc(w.pos)}</span><span class="w-more">+</span></button>
    <div class="w-body"><div>${esc(w.def)}</div>
    <div class="ex">${esc(w.example)}</div>
    <div class="quote">&ldquo;&hellip;${esc(w.excerpt)}&hellip;&rdquo;<small>Dickens, <i>A Christmas Carol</i>, Stave ${esc(w.stave)}</small></div></div>`;
  const head = el.querySelector('.w-head');
  head.addEventListener('click', () => {
    const open = el.classList.toggle('open');
    head.setAttribute('aria-expanded', open);
    el.querySelector('.w-more').innerHTML = open ? '&minus;' : '+';
    sfx.play('click');
  });
  return el;
}

// Final screen: total score and the words of this game, split by the check in round 3.
export function showSummary({ total, best, rounds, remembered, review, onAgain, onMenu }) {
  const c = h('div', 'card');
  const lines = rounds.map((r) => `<div>${esc(r.title)}: <b>${r.score}</b></div>`).join('');
  c.innerHTML = `<h2>Well done!</h2><div class="ornament">&#10043; &#10043; &#10043;</div>
    <div class="scorebox">${total}</div><div>total score &middot; ${total > best ? 'your best game!' : `best game: ${best}`}</div>
    <div style="margin:8px 0;font-size:15px">${lines}</div>`;
  const group = (title, words, cls) => {
    if (!words.length) return;
    const g = h('div', `wgroup ${cls}`, `<h3>${title} <span>${words.length}</span></h3>`);
    words.forEach((w) => g.appendChild(wordCard(w)));
    c.appendChild(g);
  };
  if (remembered.length + review.length) c.appendChild(h('p', '', '<small>Tap a word to see how Dickens used it.</small>'));
  group('Words you know', remembered, 'ok');
  group('Worth another look', review, 'no');
  c.appendChild(btn('PLAY AGAIN', '', onAgain));
  c.appendChild(btn('MAIN MENU', 'ghost', onMenu));
  return overlay(c, { slot: 'results' });
}
