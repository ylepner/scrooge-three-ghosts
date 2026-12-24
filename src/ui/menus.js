import { h, btn, overlay, closeSlot, esc, shuffle } from './dom.js';
import { QUESTIONS } from '../questions.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';

// A gold and burgundy seal, like a mark of quality: who reads the words in the game.
const teeth = Array.from({ length: 48 }, (_, i) => { const a = (i * Math.PI) / 24, r = i % 2 ? 45 : 49; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const SEAL = `<svg class="seal" viewBox="0 0 100 100" role="img" aria-label="Voiced by Evie">
  <defs><path id="seal-arc" d="M 22.5 51 A 27.5 27.5 0 0 1 77.5 51"/></defs>
  <polygon points="${teeth}" fill="#d4a72c"/><circle cx="50" cy="50" r="42" fill="#7d2035"/><circle cx="50" cy="50" r="39.5" fill="none" stroke="#f0cf6a" stroke-width="1"/>
  <text class="seal-top"><textPath href="#seal-arc" startOffset="50%" text-anchor="middle">VOICED BY</textPath></text>
  <text class="seal-name" x="50" y="63" text-anchor="middle">Evie</text>
  <text class="seal-stars" x="50" y="78" text-anchor="middle">&#9733; &#9733; &#9733;</text></svg>`;

export function showMenu({ onPlay, onLevel }) {
  const m = h('div', 'menu');
  m.innerHTML = `<div class="title">Scrooge:<br/>The Three Ghosts</div>
    <div class="sub">A Christmas Vocabulary Adventure</div>${SEAL}`;
  const box = h('div', 'buttons');
  box.appendChild(btn('PLAY', '', onPlay));
  if (store.finishedOnce) {              // the first game is played as a whole, then any round can be chosen
    box.appendChild(h('div', 'pick', 'or choose a round'));
    const rounds = h('div', 'rounds');
    [['1. The Chase', 'Past'], ['2. Word Rain', 'Present'], ['3. Memory Rush', 'Future'], ['Bonus', 'Joy']].forEach(([label, key]) => rounds.appendChild(btn(label, 'green', () => onLevel(key))));
    box.appendChild(rounds);
  }
  const row = h('div', 'row');
  row.appendChild(btn('HOW TO PLAY', 'ghost', () => showHow()));
  const snd = btn('', 'ghost', () => { sfx.toggle(); store.setMuted(sfx.muted); label(); });
  const label = () => { snd.textContent = sfx.muted ? 'SOUND OFF' : 'SOUND ON'; };
  label();
  row.appendChild(snd);
  box.appendChild(row);
  if (store.finishedOnce) box.appendChild(h('div', 'stats', `Best game ${store.data.bestGame}`));
  m.appendChild(box);
  return overlay(m, { slot: 'main', dim: false });
}

export function showHow() {
  const c = h('div', 'card');
  c.innerHTML = `<h2>How to play</h2><div class="ornament">&#10043; &#10043; &#10043;</div>
    <div class="how">
    <h3>1. The Chase</h3><p>Scrooge runs by himself. <b>Jump</b> over crates and barrels and collect coins. Jump into a <b>?</b> block to get a word: choose its meaning for extra points. When the ghost attacks, <b>jump</b> or <b>throw a coin</b> at it, or you will lose some money.</p>
    <h3>2. Word Rain</h3><p>Read the meaning at the top and <b>catch the right word</b>. Move with the arrows or drag your finger. Every right word brings money and lights up the street.</p>
    <h3>3. Memory Rush</h3><p>The words come back! <b>Tap the word</b> that matches the meaning before the time runs out. Every mistake brings the ghost closer.</p>
    <h3>Bonus</h3><p>Tap to <b>drop a gift</b> down a chimney. Golden chimneys hide a Christmas word.</p>
    <p class="keys">Keyboard: SPACE = jump or drop, X = throw, &larr; &rarr; = move, 1&ndash;4 = answer in round 3</p></div>`;
  c.appendChild(btn('GOT IT', '', () => closeSlot('how')));
  overlay(c, { slot: 'how' });
}

// Start only when sound really works. If the phone holds it back, the same button asks for one more tap;
// after that the game starts in any case.
export function soundButton(label, onGo) {
  let tries = 0, busy = false;
  const b = btn(label, '', async () => {
    if (busy) return;
    busy = true; tries += 1; sfx.heal();
    const ok = sfx.muted || await sfx.ready(1200);
    busy = false;
    if (!b.isConnected) return;
    if (ok || tries > 1) { onGo(); return; }
    b.textContent = 'TAP TO TURN SOUND ON';
  });
  return b;
}

export function showInstructions({ kicker, title, text, onGo, onSkip }) {
  const c = h('div', 'card');
  c.innerHTML = `<div class="q-label">${esc(kicker)}</div><h2>${esc(title)}</h2>
    <div class="ornament">&#10043; &#10043; &#10043;</div>${text ? `<p>${text}</p>` : ''}`;
  c.appendChild(soundButton('GO!', () => { closeSlot('intro'); onGo(); }));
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

// Copy text; the old way is for pages opened without https, where the clipboard API does not exist.
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* try the old way */ }
  const t = h('textarea');
  t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;user-select:text;-webkit-user-select:text';
  document.body.appendChild(t);
  t.select(); t.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { /* not possible here */ }
  t.remove();
  return ok;
}

// quiet text buttons: the question itself must stay the main thing on the card
const COPY_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="9" rx="1.5"/><path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v6A1.5 1.5 0 0 0 4 10.5"/></svg>';
function link(html, onClick) {
  const b = h('button', 'link', html);
  b.type = 'button';
  b.addEventListener('click', () => { sfx.play('click'); onClick(); });
  return b;
}

// A random question to think about; the button goes through all of them before any comes again.
function thinkCard() {
  const el = h('div', 'think', '<h3>A question to think about</h3><p aria-live="polite"></p>');
  const list = shuffle(QUESTIONS);
  let i = 0;
  let timer = 0;
  const copy = link('', async () => {
    const ok = await copyText(list[i % list.length].replace(/\*/g, ''));
    label(ok ? 'Copied' : 'No access');
    clearTimeout(timer); timer = setTimeout(() => label('Copy'), 1600);
  });
  const label = (t) => { copy.innerHTML = `${COPY_ICON}<span>${t}</span>`; };
  const show = () => { clearTimeout(timer); label('Copy'); el.querySelector('p').innerHTML = `<span>${esc(list[i % list.length]).replace(/\*(.+?)\*/g, '<b>$1</b>')}</span>`; };
  show();
  const row = h('div', 'think-row');
  const next = link('<span>Another question &rsaquo;</span>', () => { i += 1; show(); });
  next.classList.add('next');
  row.append(copy, next);
  el.appendChild(row);
  return el;
}

// Final screen: total score and the words of this game, split by the check in round 3.
export function showSummary({ total, best, rounds, remembered, review, listed, onAgain, onMenu }) {
  const c = h('div', 'card');
  const lines = rounds.map((r) => `<div>${esc(r.title)}: <b>${r.score}</b></div>`).join('');
  c.innerHTML = `<h2>${rounds.length ? 'Well done!' : 'Merry Christmas!'}</h2><div class="ornament">&#10043; &#10043; &#10043;</div>`;
  if (rounds.length) c.innerHTML += `<div class="scorebox">${total}</div><div>total score &middot; ${total > best ? 'your best game!' : `best game: ${best}`}</div>
    <div style="margin:8px 0;font-size:15px">${lines}</div>`;
  c.appendChild(thinkCard());
  const group = (title, words, cls) => {
    if (!words.length) return;
    const g = h('div', `wgroup ${cls}`, `<h3>${title} <span>${words.length}</span></h3>`);
    words.forEach((w) => g.appendChild(wordCard(w)));
    c.appendChild(g);
  };
  c.appendChild(h('p', '', '<small>Tap a word to see how Dickens used it.</small>'));
  group('Words from the book', listed, 'ok');
  group('Words you know', remembered, 'ok');
  group('Worth another look', review, 'no');
  c.appendChild(btn('PLAY AGAIN', '', onAgain));
  c.appendChild(btn('MAIN MENU', 'ghost', onMenu));
  return overlay(c, { slot: 'results' });
}
