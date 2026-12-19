import { sfx } from './audio.js';
export const FONT = 'Georgia, "Palatino Linotype", serif';

// The canvas is 720x1280; scenes draw in 360x640 "logical" pixels via camera zoom 2.
export function setupCam(scene) {
  const c = scene.cameras.main;
  c.setZoom(2);
  c.centerOn(180, scene.camY ?? 320);
  c.setBackgroundColor('#3e4266');
}

export function txt(scene, x, y, str, size = 14, color = '#f3e6c4', o = {}) {
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: size + 'px', fontStyle: 'bold', color,
    stroke: o.stroke ?? '#1b0a10', strokeThickness: o.st ?? 3, align: o.align || 'left',
    wordWrap: o.w ? { width: o.w } : undefined, resolution: 2,
  }).setOrigin(o.ox ?? 0, o.oy ?? 0);
}

// Floating feedback text that rises and fades.
export function pop(scene, x, y, str, color = '#ffe27a') {
  const t = txt(scene, x, y, str, 16, color, { ox: 0.5, oy: 0.5 }).setDepth(90);
  scene.tweens.add({ targets: t, y: y - 36, alpha: 0, duration: 900, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  return t;
}

export { sfx };
