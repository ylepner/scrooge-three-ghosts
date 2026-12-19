import { sfx } from '../audio.js';

export const root = () => document.getElementById('ui');

export function h(tag, cls = '', html = '') {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

export function btn(label, cls, onClick) {
  const b = h('button', `btn ${cls || ''}`, label);
  b.type = 'button';
  b.addEventListener('click', () => { sfx.play('click'); onClick(); });
  return b;
}

// Show an overlay (replacing any overlay with the same `slot`). Returns close().
export function overlay(content, { slot = 'main', dim = true, top = false } = {}) {
  closeSlot(slot);
  const o = h('div', `overlay${dim ? ' dim' : ''}${top ? ' top' : ''}`);
  o.dataset.slot = slot;
  o.appendChild(content);
  root().appendChild(o);
  return () => o.remove();
}

export function closeSlot(slot) {
  root().querySelectorAll(`[data-slot="${slot}"]`).forEach((n) => n.remove());
}

export function clearUI() { root().innerHTML = ''; }

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
