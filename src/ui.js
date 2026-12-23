import { sfx } from './audio.js';
export const FONT = 'Georgia, "Palatino Linotype", serif';
// Georgia draws 0 like the letter o; these fonts have full-height figures.
export const NUM_FONT = '"Palatino Linotype", Palatino, "Book Antiqua", serif';

// The canvas is 720x1280; scenes draw in 360x640 "logical" pixels via camera zoom 2.
export function setupCam(scene) {
  const c = scene.cameras.main;
  c.setZoom(2);
  c.centerOn(180, scene.camY ?? 320);
  c.setBackgroundColor('#3e4266');
}

export function txt(scene, x, y, str, size = 14, color = '#f3e6c4', o = {}) {
  return scene.add.text(x, y, str, {
    fontFamily: o.font ?? FONT, fontSize: size + 'px', fontStyle: 'bold', color,
    stroke: o.stroke ?? '#1b0a10', strokeThickness: o.st ?? 3, align: o.align || 'left',
    wordWrap: o.w ? { width: o.w } : undefined, resolution: 2,
  }).setOrigin(o.ox ?? 0, o.oy ?? 0);
}

// Floating feedback text that rises and fades.
export function pop(scene, x, y, str, color = '#ffe27a', o = {}) {
  const t = txt(scene, x, y, str, 16, color, { ox: 0.5, oy: 0.5, ...o }).setDepth(90);
  scene.tweens.add({ targets: t, y: y - 36, alpha: 0, duration: 900, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  return t;
}

export { sfx };

// Comic-style speech bubble whose tail tip sits at (x, y). Destroys itself after `ms`.
export function bubble(scene, x, y, str, ms = 2200, o = {}) {
  const t = txt(scene, 0, 0, str, o.size ?? 12, o.color ?? '#2b1a12', { st: 0, w: o.w ?? 170, align: 'center', ox: 0.5, oy: 0.5 });
  const w = t.width + 18, h = t.height + 14;
  const cx = Math.max(w / 2 + 4, Math.min(356 - w / 2, x));
  const tail = Math.max(-(w / 2 - 12), Math.min(w / 2 - 12, x - cx));
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.3); g.fillRoundedRect(-w / 2 + 2, -h - 10 + 3, w, h, 9);
  g.fillStyle(o.fill ?? 0xfff6dc, 1); g.fillRoundedRect(-w / 2, -h - 10, w, h, 9);
  g.lineStyle(2, o.stroke ?? 0xd4a72c, 1); g.strokeRoundedRect(-w / 2, -h - 10, w, h, 9);
  g.fillStyle(o.fill ?? 0xfff6dc, 1); g.fillTriangle(tail - 6, -11, tail + 6, -11, tail, 0);
  t.setPosition(0, -10 - h / 2);
  const c = scene.add.container(cx, y, [g, t]).setDepth(110).setAlpha(0);
  scene.tweens.add({ targets: c, alpha: 1, duration: 150 });
  scene.tweens.add({ targets: c, alpha: 0, delay: ms, duration: 250, onComplete: () => c.destroy() });
  return c;
}

// Round button on the canvas: raised edge, soft light on top, gold ring. Children go on top of it.
export function roundButton(scene, x, y, r, face, edge, children = []) {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.35); g.fillCircle(0, 7, r + 1);
  g.fillStyle(edge, 1); g.fillCircle(0, 4, r);
  g.fillStyle(face, 1); g.fillCircle(0, 0, r);
  g.fillStyle(0xffffff, 0.1); g.fillEllipse(0, -r * 0.42, r * 1.45, r * 0.85);
  g.lineStyle(3, 0xd4a72c, 1); g.strokeCircle(0, 0, r);
  g.lineStyle(1, 0xf0cf6a, 0.45); g.strokeCircle(0, 0, r - 5);
  return scene.add.container(x, y, [g, ...children]).setDepth(60);
}
