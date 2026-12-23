import { sfx } from '../audio.js';

export const root = () => document.getElementById('ui');

export function h(tag, cls = '', html = '') {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

// Two bars drawn by hand: a font character is never exactly in the middle of the circle.
export const PAUSE_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>';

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
