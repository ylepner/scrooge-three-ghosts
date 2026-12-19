import { h, btn, overlay, closeSlot, esc, shuffle } from './dom.js';
import { DICKENS } from '../vocab.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';

const TABS = [
  ['all', 'All words'],
  ['practise', 'To practise'],
  ['learned', 'Learned'],
];

export function showWordBook({ onClose }) {
  let tab = 'all';
  const open = new Set();

  const card = h('div', 'card book');
  const render = () => {
    const c = store.counts();
    const met = 12 - c.NEW;
    card.innerHTML = `<h2>My Christmas Word Book</h2><div class="ornament">&#10043; &#10043; &#10043;</div>
      <div class="book-stats"><div><b>${met}</b>met</div><div><b>${c.LEARNED}</b>learned</div><div><b>${c.PRACTISING}</b>to practise</div></div>`;
    const tabs = h('div', 'tabs');
    TABS.forEach(([id, label]) => {
      const t = h('button', `tab${tab === id ? ' on' : ''}`, label);
      t.type = 'button';
      t.addEventListener('click', () => { tab = id; sfx.play('click'); render(); });
      tabs.appendChild(t);
    });
    card.appendChild(tabs);

    const list = h('div', 'wlist');
    const words = DICKENS.filter((w) => {
      const s = store.status(w.word);
      if (tab === 'practise') return s === 'PRACTISING';
      if (tab === 'learned') return s === 'LEARNED';
      return true;
    });
    if (!words.length) {
      list.appendChild(h('div', 'empty', tab === 'practise' ? 'Nothing to practise. Lovely!' : 'No learned words yet. Keep playing!'));
    }
    words.forEach((w) => list.appendChild(entryCard(w)));
    card.appendChild(list);
    card.appendChild(btn('BACK', 'ghost', () => { closeSlot('book'); onClose?.(); }));
  };

  const entryCard = (w) => {
    const status = store.status(w.word);
    const el = h('div', `w ${status === 'NEW' ? 'new' : ''}${open.has(w.word) ? ' open' : ''}`);
    el.innerHTML = `<div class="w-head"><span class="w-word">${esc(w.word)}</span><span class="w-pos">${esc(w.pos)}</span><span class="badge ${status}">${status}</span></div>
      <div class="w-body"><div>${esc(w.def)}</div>
      <div class="ex">&ldquo;${esc(w.example)}&rdquo;</div>
      <div class="quote">&ldquo;&hellip;${esc(w.excerpt)}&hellip;&rdquo;<small>Dickens, <i>A Christmas Carol</i>, Stave ${esc(w.stave)}</small></div></div>`;
    el.addEventListener('click', (ev) => {
      if (ev.target.closest('button')) return;
      open.has(w.word) ? open.delete(w.word) : open.add(w.word);
      el.classList.toggle('open');
      sfx.play('click');
    });
    if (status === 'PRACTISING') {
      const body = el.querySelector('.w-body');
      const b = btn('Try again', 'small', () => retry(w, el));
      body.appendChild(b);
    }
    return el;
  };

  // mini question inside the card (does not need the game)
  const retry = (w, el) => {
    const [right, ...wrongs] = w.choices;
    const opts = shuffle([{ t: right, ok: true }, ...wrongs.map((t) => ({ t, ok: false }))]);
    const body = el.querySelector('.w-body');
    body.innerHTML = '<div class="q-label">WHAT DOES IT MEAN?</div>';
    const box = h('div', 'opts');
    opts.forEach((o, i) => {
      const b = h('button', 'opt', `<b>${'ABC'[i]}</b><span>${esc(o.t)}</span>`);
      b.type = 'button';
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        store.answer(w.word, o.ok, 'book');
        sfx.play(o.ok ? 'good' : 'soft');
        b.classList.add(o.ok ? 'right' : 'wrong');
        box.querySelectorAll('.opt').forEach((x) => { x.disabled = true; });
        const fb = h('div', `feedback ${o.ok ? 'good' : 'soft'}`, o.ok ? '<span class="big">You remembered it!</span>' : `<span class="big">Not quite.</span>${esc(w.def)}`);
        body.appendChild(fb);
        const next = h('button', 'btn small', 'OK');
        next.type = 'button';
        next.addEventListener('click', (e2) => { e2.stopPropagation(); render(); });
        body.appendChild(next);
      });
      box.appendChild(b);
    });
    body.appendChild(box);
  };

  render();
  return overlay(card, { slot: 'book' });
}
