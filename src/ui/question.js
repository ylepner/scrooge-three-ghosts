import { h, overlay, esc, shuffle } from './dom.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';

const PRAISE = ['Brilliant!', 'Well done!', 'You remembered it!', 'Lovely!'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// "What does X mean?" panel. Resolves { correct } after feedback. The game must stay paused until then.
// type: stored in the mastery record ('choose' in level 1).
export function askMeaning(entry, { type = 'choose', label = 'WHAT DOES THIS WORD MEAN?' } = {}) {
  return new Promise((resolve) => {
    const [right, ...wrongs] = entry.choices;
    const options = shuffle([{ t: right, ok: true }, ...wrongs.map((t) => ({ t, ok: false }))]);
    const card = h('div', 'card');
    card.innerHTML = `<div class="q-label">${esc(label)}</div>
      <div class="q-word">${esc(entry.form)}</div>
      <div class="q-sub">${esc(entry.pos)}</div>`;
    const list = h('div', 'opts');
    let answered = false;
    options.forEach((o, i) => {
      const b = h('button', 'opt', `<b>${'ABC'[i]}</b><span>${esc(o.t)}</span>`);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const correct = o.ok;
        store.answer(entry.word, correct, type);
        sfx.play(correct ? 'good' : 'soft');
        b.classList.add(correct ? 'right' : 'wrong');
        if (!correct) [...list.children].forEach((c, k) => { if (options[k].ok) c.classList.add('right'); });
        const fb = h('div', `feedback ${correct ? 'good' : 'soft'}`);
        fb.innerHTML = correct
          ? `<span class="big">${pick(PRAISE)}</span>${esc(entry.def)}`
          : `<span class="big">Not quite. Try again!</span><b>${esc(entry.form)}</b>: ${esc(entry.def)}`;
        card.appendChild(fb);
        const go = h('button', 'btn small', 'Continue');
        go.type = 'button';
        card.appendChild(go);
        let done = false;
        const finish = () => { if (done) return; done = true; close(); resolve({ correct }); };
        go.addEventListener('click', finish);
        setTimeout(finish, correct ? 1800 : 3200);
      });
      list.appendChild(b);
    });
    card.appendChild(list);
    const close = overlay(card, { slot: 'question' });
    sfx.resume();
    sfx.play('open');
    setTimeout(() => sfx.speak(entry.form), 150);   // the word is read out as soon as the question opens
  });
}
