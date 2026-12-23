// Finer pixel art shared by all scenes: Scrooge, the three ghosts, sky, London skyline, snowy roads.
// Characters are drawn small and shown at scale 1.5 (3 screen pixels per art pixel).
import Phaser from 'phaser';
import { GROUND_Y } from './config.js';

const NEAREST = Phaser.Textures.FilterMode.NEAREST;
export const HD_SCALE = 1.5;
export const RUN_FRAMES = 6;
export const GHOST_FRAMES = 4;      // every ghost has this many frames

export function tex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h);
  draw(t.context, w, h);
  t.refresh();
  t.setFilter(NEAREST);
}
export const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
export function limb(c, x0, y0, x1, y1, w, col) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
  for (let i = 0; i <= n; i++) box(c, x0 + ((x1 - x0) * i) / n - w / 2, y0 + ((y1 - y0) * i) / n - w / 2, w, w, col);
}
export function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// Outline so the figure stands out from the houses, and coloured light on its left edge.
export function finish(c, w, h, { rim = [150, 195, 255], line = [18, 8, 20] } = {}) {
  const img = c.getImageData(0, 0, w, h), src = new Uint8ClampedArray(img.data), d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (solid(x, y)) {
      if (!solid(x - 1, y)) rim.forEach((v, k) => { d[i + k] = src[i + k] * 0.55 + v * 0.45; });
    } else if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
      [d[i], d[i + 1], d[i + 2]] = line; d[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
}

// ---------- Scrooge, 38x44, facing right ----------
const DAY = { coat: '#8a2438', coatD: '#5c1626', coatL: '#ad3a4e', pants: '#4a4c66', pantsD: '#33354c', shoe: '#221a26',
  skin: '#f2c8a0', skinD: '#d79f78', hair: '#e8e8f0', hat: '#2c2636', hatL: '#4b4258', gold: '#e6b93c', scarf: '#2f8a5a', scarfD: '#1f6441' };
const NIGHT = { ...DAY, coat: '#f3ecdc', coatD: '#cfc5b4', coatL: '#fffaf0', pants: '#f2c8a0', pantsD: '#d79f78', shoe: '#a8324a' };
let C = DAY;

function leg(c, hx, hy, thigh, bend, dark) {
  const kx = hx + Math.sin(thigh) * 6, ky = hy + Math.cos(thigh) * 6, a = thigh - bend;
  const fx = kx + Math.sin(a) * 6, fy = ky + Math.cos(a) * 6;
  const col = dark ? C.pantsD : C.pants;
  limb(c, hx, hy, kx, ky, 4, col); limb(c, kx, ky, fx, fy, 3, col);
  box(c, fx - 2, fy - 1, 6, 3, C.shoe); box(c, fx - 1, fy - 1, 2, 1, C.gold);
}
function arm(c, x, y, a, dark, bend) {
  const ex = x + Math.sin(a) * 5, ey = y + Math.cos(a) * 5, b = a + bend;
  const hx = ex + Math.sin(b) * 5, hy = ey + Math.cos(b) * 5;
  limb(c, x, y, ex, ey, 4, dark ? C.coatD : C.coatL); limb(c, ex, ey, hx, hy, 3, dark ? C.coatD : C.coatL);
  box(c, hx - 1, hy - 1, 3, 3, dark ? C.skinD : C.skin);
}
function scroogeFrame(c, o) {
  const y = o.bob, s = o.wave, bend = o.bend ?? (o.hurt ? 0.3 : 1.2);
  // scarf tail flying behind him
  if (!o.night) for (let i = 0; i < 9; i++) box(c, 13 - i, 18 + y + Math.round(Math.sin(s + i * 0.7) * 1.4), 1, 3, i % 4 === 3 ? '#e8d9a8' : C.scarfD);
  arm(c, 20, 21 + y, o.arms[1], true, bend);
  leg(c, 18, 29 + y, ...o.legs[1], true);
  // coat tails
  for (let i = 0; i < 7; i++) box(c, 14 - i * 0.7, 26 + y + i, 5, 1, C.coatD);
  leg(c, 19, 29 + y, ...o.legs[0], false);
  // coat (a long nightshirt at night)
  if (o.night) { box(c, 13, 28 + y, 12, 8, C.coat); box(c, 13, 28 + y, 3, 8, C.coatD); box(c, 13, 35 + y, 12, 1, '#e88aa0'); }
  box(c, 14, 19 + y, 11, 11, C.coat); box(c, 14, 19 + y, 3, 11, C.coatD); box(c, 25, 21 + y, 1, 7, C.coat);
  box(c, 22, 20 + y, 1, 10, C.coatL); box(c, 23, 22 + y, 1, 1, C.gold); box(c, 23, 25 + y, 1, 1, C.gold); box(c, 23, 28 + y, 1, 1, C.gold);
  arm(c, 18, 21 + y, o.arms[0], false, bend);
  // head: side whiskers, long nose, a worried eye
  box(c, 14, 9 + y, 10, 8, C.skin); box(c, 14, 15 + y, 8, 2, C.skinD);
  box(c, 24, 12 + y, 3, 2, C.skin); box(c, 24, 14 + y, 2, 1, C.skinD);
  box(c, 12, 9 + y, 4, 7, C.hair); box(c, 15, 13 + y, 2, 4, C.hair); box(c, 12, 14 + y, 2, 2, '#b9b9ca');
  box(c, 20, 10 + y, 3, 3, '#ffffff'); box(c, o.hurt ? 21 : 22, 11 + y, 1, o.hurt ? 1 : 2, '#1a1220'); box(c, 19, 9 + y, 4, 1, '#c9c9d6');
  box(c, 21, 15 + y, 3, o.open ? 2 : 1, '#7a2a30');
  if (o.sleep) { box(c, 19, 10 + y, 5, 3, C.skin); box(c, 20, 12 + y, 3, 1, '#7a5a48'); }
  if (o.night) {                                                     // nightcap with a pompom
    box(c, 13, 17 + y, 11, 2, C.coatL);
    for (let i = 0; i < 7; i++) box(c, 12 - i * 0.6, 7 + y - i, 13 - i * 1.4, 1, i % 4 < 2 ? '#c23a4a' : '#f3ecdc');
    for (let i = 0; i < 6; i++) box(c, 9 - i, 1 + y + i * 1.3, 4, 3, i % 3 ? '#c23a4a' : '#f3ecdc');
    box(c, 2, 9 + y, 5, 5, '#fffaf0'); box(c, 11, 7 + y, 14, 3, '#fffaf0');
    return;
  }
  // scarf round the neck
  box(c, 13, 17 + y, 11, 3, C.scarf); box(c, 13, 19 + y, 11, 1, C.scarfD); box(c, 17, 17 + y, 1, 3, '#e8d9a8'); box(c, 21, 17 + y, 1, 3, '#e8d9a8');
  // top hat
  const t = o.hurt ? -1 : 0;
  box(c, 10 + t, 7 + y + t, 17, 2, C.hat); box(c, 13 + t, 1 + y + t, 11, 6, C.hat); box(c, 20 + t, 1 + y + t, 2, 5, C.hatL); box(c, 13 + t, 5 + y + t, 11, 2, C.gold);
}

// Scrooge in his nightshirt: a run frame number, 'stand', 'sleep' or 'joy'
export function nightScrooge(scene, key, pose) {
  const p = (pose / RUN_FRAMES) * Math.PI * 2;
  const L = (q) => [0.85 * Math.sin(q) + 0.1, 0.25 + 1.15 * Math.max(0, Math.cos(q + 0.4))];
  const o = pose === 'joy' ? { bob: 0, open: true, legs: [[0.5, 0.9], [-0.4, 0.5]], arms: [2.6, 2.3], bend: 0.3 }
    : typeof pose === 'number' ? { bob: Math.abs(Math.sin(p)) > 0.5 ? 1 : 0, legs: [L(p), L(p + Math.PI)], arms: [-0.9 * Math.sin(p) - 0.1, 0.9 * Math.sin(p) - 0.1] }
      : { bob: 0, sleep: pose === 'sleep', legs: [[0.12, 0.1], [-0.18, 0.1]], arms: [0.1, -0.1], bend: 0.5 };
  tex(scene, key, 38, 44, (c, w, h) => { C = NIGHT; scroogeFrame(c, { wave: 0, night: true, ...o }); C = DAY; finish(c, w, h, { rim: [255, 240, 200] }); });
}

function scrooge(scene) {
  const make = (key, o) => tex(scene, key, 38, 44, (c, w, h) => { scroogeFrame(c, o); finish(c, w, h); });
  for (let i = 0; i < RUN_FRAMES; i++) {
    const p = (i / RUN_FRAMES) * Math.PI * 2;
    const L = (q) => [0.85 * Math.sin(q) + 0.1, 0.25 + 1.15 * Math.max(0, Math.cos(q + 0.4))];
    make('hs' + i, { bob: Math.abs(Math.sin(p)) > 0.5 ? 1 : 0, wave: p, legs: [L(p), L(p + Math.PI)], arms: [-0.9 * Math.sin(p) - 0.1, 0.9 * Math.sin(p) - 0.1] });
  }
  make('hs_j', { bob: 0, wave: 1, open: true, legs: [[1.15, 1.5], [-0.25, 0.9]], arms: [1.5, -1.3] });
  make('hs_i', { bob: 0, wave: 2, legs: [[0.12, 0.1], [-0.18, 0.1]], arms: [0.1, -0.1], bend: 0.5 });
  // the cover: Scrooge holds up a lantern
  tex(scene, 'hs_l', 38, 44, (c, w, h) => {
    scroogeFrame(c, { bob: 0, wave: 2, legs: [[0.14, 0.1], [-0.2, 0.1]], arms: [1.35, -0.1], bend: 0.5 });
    box(c, 28, 22, 1, 2, '#8a6a1a'); box(c, 26, 24, 6, 1, C.gold); box(c, 26, 25, 6, 7, '#ffe27a'); box(c, 28, 26, 2, 5, '#fffbe0');
    box(c, 26, 25, 1, 7, '#8a6a1a'); box(c, 31, 25, 1, 7, '#8a6a1a'); box(c, 25, 32, 8, 1, C.gold);
    finish(c, w, h);
  });
  make('hs_h', { bob: 1, wave: 3, open: true, hurt: true, legs: [[0.6, 0.3], [-0.5, 0.3]], arms: [2.3, 2.0] });
}

// ---------- Ghost of Christmas Past, 60x60, reaching to the right: a living candle ----------
function ghostFrame(c, f) {
  const p = (f / GHOST_FRAMES) * Math.PI * 2;
  const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const put = (x, y, col, a = 1) => { c.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`; c.fillRect(Math.round(x), Math.round(y), 1, 1); };
  // robe: widens, bends backwards and melts into mist
  for (let y = 25; y < 59; y++) {
    const t = (y - 25) / 34;
    const mid = 35 - t * t * 13 + Math.sin(p + t * 5) * 2.2 * t, half = 6 + t * 8;
    for (let x = Math.floor(mid - half); x <= mid + half; x++) {
      const u = (x - mid) / half;
      const tear = t > 0.72 && Math.sin(x * 0.95 + p) * 0.16 + 0.86 < t;
      if (tear) continue;
      const fold = Math.sin(u * 7 + t * 4 + p) > 0.45;
      const edge = Math.abs(u) > 0.82;
      const col = mixc(edge ? [150, 190, 255] : fold ? [196, 218, 255] : [246, 250, 255], [110, 150, 235], t * 0.75);
      put(x, y, col, 0.97 - t * 0.45);
    }
  }
  // golden belt
  for (let x = 28; x < 42; x++) { put(x, 33, [255, 214, 110]); if (x % 3 === 0) put(x, 34, [214, 160, 50]); }
  // sleeves and hands reaching for Scrooge
  const reach = Math.round(Math.sin(p));
  [[29, 1, 0.85], [26, -1, 1]].forEach(([ay, k, al]) => {
    for (let i = 0; i < 15; i++) {
      const y = ay + Math.sin(i / 5 + p * 0.5) * 0.8 * k, hgt = i < 11 ? 4 + Math.floor(i / 4) : 3;
      for (let j = 0; j < hgt; j++) put(39 + i, y + j, i > 10 ? [255, 236, 214] : j === hgt - 1 ? [150, 186, 250] : [226, 238, 255], al);
    }
    [0, 2].forEach((j) => { for (let x = 54; x <= 55 + reach; x++) put(x, ay + j, [255, 236, 214], al); });
  });
  // head
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= 52) put(37 + x, 19 + y, x < -3 ? [214, 222, 246] : [255, 243, 226]);
  // long pale hair streaming back
  for (let i = 0; i < 15; i++) for (let j = 0; j < 5 - Math.floor(i / 5); j++) put(33 - i, 15 + j + i * 0.45 + Math.sin(p + i * 0.5) * 1.3, j === 0 ? [255, 255, 255] : [206, 222, 255], 1 - i * 0.045);
  // eyes and open mouth
  box(c, 37, 17, 2, 4, '#1d2a5c'); box(c, 41, 17, 2, 4, '#1d2a5c'); box(c, 38, 17, 1, 1, '#9fd0ff'); box(c, 42, 17, 1, 1, '#9fd0ff');
  box(c, 39, 22, 3, 3, '#33407a'); box(c, 36, 15, 3, 1, '#a9b6dc'); box(c, 41, 15, 3, 1, '#a9b6dc');
  // the flame on its head
  for (let y = 0; y < 13; y++) {
    const t = y / 13, half = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62) * 5.5, mid = 37 - (1 - t) * 3 + Math.sin(p + y * 0.6) * (1 - t) * 2;
    for (let x = Math.floor(mid - half); x <= mid + half; x++) {
      const u = Math.abs(x - mid) / Math.max(1, half);
      put(x, y + 1, u < 0.4 && t > 0.35 ? [255, 255, 235] : u < 0.75 ? [255, 226, 120] : [255, 168, 60]);
    }
  }
}

// ---------- Ghost of Christmas Present, 64x76: a jolly giant with a torch ----------
function ghostPresentFrame(c, f) {
  const p = (f / GHOST_FRAMES) * Math.PI * 2, r = rng(31);
  const G = '#2c9150', Gd = '#1d6b3a', Gl = '#46b36c', F = '#fbf7ec', Fd = '#d9d2c4', S = '#f4c49c', Sd = '#d99b74', H = '#8a4218', Hl = '#ad5c26';
  const disc = (cx, cy, rad, col) => { for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.5) box(c, cx + x, cy + y, 1, 1, col); };
  // robe
  for (let y = 32; y < 73; y++) {
    const t = (y - 32) / 41, half = 13 + Math.min(1, t * 5) * 4 + t * 7;
    for (let x = Math.ceil(34 - half); x <= 34 + half; x++) {
      const u = (x - 34) / half, fold = Math.sin(u * 9 + t * 2);
      box(c, x, y, 1, 1, u > 0.8 || fold < -0.55 ? Gd : fold > 0.7 ? Gl : G);
    }
  }
  // fur hem and fur down the front, bare chest
  for (let x = 10; x < 59; x += 3) disc(x, 72, 2, x % 2 ? F : Fd);
  for (let y = 33; y < 71; y += 3) { disc(29 - (y < 42 ? 3 - (y - 33) / 3 : 0), y, 2, y % 2 ? F : Fd); disc(39 + (y < 42 ? 3 - (y - 33) / 3 : 0), y, 2, y % 2 ? Fd : F); }
  box(c, 30, 32, 9, 9, S); box(c, 32, 41, 5, 3, S); box(c, 34, 35, 1, 6, Sd);
  box(c, 19, 50, 30, 3, '#b98a2a'); box(c, 31, 49, 6, 5, '#ffd84a'); box(c, 33, 50, 2, 3, '#b98a2a');
  // right arm resting on the belt
  limb(c, 49, 37, 54, 46, 7, G); limb(c, 54, 46, 47, 51, 6, Gd); disc(48, 51, 2, F); disc(45, 51, 2, S);
  // left arm raised with a burning torch
  limb(c, 20, 37, 12, 33, 7, G); limb(c, 12, 33, 9, 25, 6, Gl); disc(9, 23, 3, F); disc(9, 19, 2, S);
  limb(c, 9, 23, 9, 10, 3, '#8a5a24'); box(c, 6, 9, 7, 3, '#d4a72c');
  for (let y = 0; y < 9; y++) { const h2 = Math.sin(((y + 2) / 11) * Math.PI) * 3.6, m = 9 + Math.sin(p + y * 0.8) * (9 - y) * 0.22; for (let x = Math.ceil(m - h2); x <= m + h2; x++) box(c, x, y + 1, 1, 1, Math.abs(x - m) < h2 * 0.45 && y > 3 ? '#fffbd0' : y > 2 ? '#ffd24a' : '#ff9a3c'); }
  // head: curls, broad face, beard, laughing mouth
  [[24, 14], [23, 19], [24, 24], [44, 14], [45, 19], [44, 24], [27, 11], [41, 11]].forEach(([x, y], i) => disc(x, y, 3, i % 2 ? H : Hl));
  disc(34, 19, 9, S);
  for (let y = 22; y < 35; y++) { const half = 9.5 - Math.max(0, y - 26) * 0.95; for (let x = Math.ceil(34 - half); x <= 34 + half; x++) box(c, x, y, 1, 1, r() > 0.72 ? Hl : H); }
  box(c, 28, 20, 13, 3, S); box(c, 27, 20, 3, 2, '#ee9a84'); box(c, 39, 20, 3, 2, '#ee9a84');
  box(c, 33, 18, 3, 4, Sd); box(c, 33, 18, 2, 3, '#ffd9b8');
  box(c, 29, 23, 11, 2, Hl); box(c, 31, 25, 7, 3, '#7a1a22'); box(c, 31, 25, 7, 1, '#ffffff');
  box(c, 29, 16, 3, 3, '#ffffff'); box(c, 37, 16, 3, 3, '#ffffff'); box(c, 30, 16, 2, 3, '#22304a'); box(c, 37, 16, 2, 3, '#22304a');
  box(c, 28, 14, 5, 1, H); box(c, 36, 14, 5, 1, H);
  // holly crown with berries and icicles
  for (let i = 0; i < 9; i++) { const x = 24 + i * 2.5, y = 10 - Math.sin((i / 8) * Math.PI) * 3; disc(x, y, 2, i % 2 ? '#1f7a3a' : '#2f9e4a'); box(c, x, y - 3, 1, 1, '#2f9e4a'); }
  [[27, 8], [34, 6], [35, 7], [41, 8]].forEach(([x, y]) => box(c, x, y, 2, 2, '#e8322e'));
  [[26, 11], [31, 9], [38, 9], [43, 11]].forEach(([x, y]) => box(c, x, y, 1, 3, '#d8f0ff'));
}

// ---------- Ghost of Christmas Yet to Come, 68x86, pointing to the left ----------
function ghostFutureFrame(c, f) {
  const p = (f / GHOST_FRAMES) * Math.PI * 2;
  for (let y = 0; y < 85; y++) {
    const t = y / 84;
    // hood, shoulders, then a shroud that widens and hangs in rags
    const half = y < 24 ? 12 * Math.sqrt(Math.max(0, 1 - ((y - 15) / 15.5) ** 2)) : 11 + Math.min(1, (y - 24) / 9) * 8 + t * 7;
    const mid = 38 + (y < 4 ? 2 : 0) + Math.sin(p + t * 6) * 2 * t * t;
    for (let x = Math.ceil(mid - half); x <= mid + half; x++) {
      if (y > 62 && Math.sin(x * 0.8 + p * 0.5) * 9 + Math.sin(x * 0.31) * 6 + 74 < y) continue;
      const u = (x - mid) / Math.max(1, half), fold = Math.sin(u * 8 + t * 5 + Math.sin(p) * 0.4);
      box(c, x, y, 1, 1, u < -0.8 ? '#39406a' : fold > 0.75 ? '#2b2f52' : fold < -0.5 ? '#0c0d1c' : '#181a32');
    }
  }
  // nothing under the hood but two cold eyes
  for (let y = -10; y <= 9; y++) for (let x = -8; x <= 7; x++) if ((x * x) / 60 + (y * y) / 96 <= 1) box(c, 35 + x, 16 + y, 1, 1, '#020208');
  for (let y = -10; y <= 9; y++) { const x = -Math.sqrt(Math.max(0, 60 * (1 - (y * y) / 96))); box(c, 35 + x - 1, 16 + y, 1, 1, '#4a5284'); }
  [[30, 15], [37, 15]].forEach(([x, y]) => { box(c, x - 1, y - 1, 5, 4, 'rgba(120,150,255,0.35)'); box(c, x, y, 3, 2, '#a9bcff'); box(c, x + 1, y, 1, 1, '#ffffff'); });
  // wide sleeve and a long bony hand
  const s = Math.round(Math.sin(p) * 1);
  for (let i = 0; i < 20; i++) { const hgt = 6 + (i / 20) * 8; box(c, 31 - i, 33 + s * (i / 20), 1, hgt, i === 19 ? '#4a5284' : i % 5 === 2 ? '#0c0d1c' : '#20233f'); if (i > 8 && i % 3) box(c, 31 - i, 33 + hgt, 1, 2 + (i % 4), '#181a32'); }
  const B = '#dfe6f4', Bd = '#97a3c4';
  box(c, 7, 35 + s, 6, 4, B); box(c, 7, 38 + s, 6, 1, Bd); box(c, 1, 35 + s, 7, 1, B); box(c, 4, 35 + s, 1, 1, Bd);
  box(c, 5, 37 + s, 3, 1, Bd); box(c, 5, 38 + s, 1, 3, B); box(c, 7, 39 + s, 1, 3, B); box(c, 9, 39 + s, 1, 3, B); box(c, 11, 33 + s, 1, 2, B);
}

// ---------- scenery: one palette per scene ----------
const THEMES = {
  '': { sky: ['#060920', '#101640', '#2a2c62', '#574a7c'], moon: true, stars: '#dfe6ff',
    back: '#434a8c', front: '#151a42', lit: '#e0a548', clock: '#ffe9a0',
    road: '#23264a', stones: ['#343965', '#30345e', '#393e6c', '#2d3159'], edge: '#474d7e', shade: '10,12,36', snow: ['#eef3ff', '#dbe6fc', '#a9bbe6'], bank: ['#dfe8fd', '#b4c2e8', '#8d9dcf'] },
  _p: { sky: ['#3f3aa0', '#7a4fb4', '#d2709e', '#ffb884'], stars: '#ffe0f0',
    back: '#74469c', front: '#5b3585', lit: '#ffe08a', clock: '#fff6c8',
    road: '#4c3565', stones: ['#6a4d84', '#63477c', '#71538b', '#5d4275'], edge: '#8767a2', shade: '40,16,60', snow: ['#fff4fb', '#f6dff2', '#cfa9d8'], bank: ['#fff0f8', '#ecc9e4', '#c398cc'] },
  _f: { sky: ['#020309', '#060a18', '#0e1428', '#1b2540'], stars: '#7f8fc0',
    back: '#2a3760', front: '#0b0f20', lit: '#33486e', clock: '#8fb0c8',
    road: '#12152a', stones: ['#1f2440', '#1b203a', '#232847', '#191d35'], edge: '#2f365c', shade: '2,3,12', snow: ['#b9c6e2', '#98a7cc', '#5b688f'], bank: ['#8f9dc2', '#65739b', '#46527a'] },
  _j: { sky: ['#4fa6e8', '#8accf4', '#cfeafa', '#ffeccb'],
    back: '#c3d3f0', front: '#a9bae0', lit: '#fff0b0', clock: '#fff6d0',
    road: '#b9c9e8', stones: ['#d3dff4', '#cddaf1', '#d9e4f7', '#c8d6ef'], edge: '#eaf1fc', shade: '120,140,190', snow: ['#ffffff', '#eef5ff', '#bccdec'], bank: ['#ffffff', '#eaf2ff', '#cfddf5'] },
};
export const FAR_H = 260;

function sky(scene, theme, T) {
  tex(scene, 'sky' + theme, 360, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, GROUND_Y - 60);
    T.sky.forEach((col, i) => g.addColorStop(i / (T.sky.length - 1), col));
    c.fillStyle = g; c.fillRect(0, 0, 360, 640);
    const r = rng(7);
    for (let i = 0; T.stars && i < 90; i++) {
      const x = Math.floor(r() * 360), y = Math.floor(r() * 290), big = r() > 0.9;
      c.globalAlpha = (1 - y / 330) * (0.45 + r() * 0.55);
      box(c, x, y, 1, 1, T.stars); if (big) { box(c, x - 1, y, 3, 1, T.stars); box(c, x, y - 1, 1, 3, T.stars); }
    }
    c.globalAlpha = 1;
    if (T.moon) {
      const m = c.createRadialGradient(296, 100, 10, 296, 100, 70);
      m.addColorStop(0, 'rgba(255,244,205,0.38)'); m.addColorStop(1, 'rgba(255,244,205,0)');
      c.fillStyle = m; c.fillRect(220, 25, 140, 150);
      for (let y = -21; y <= 21; y++) for (let x = -21; x <= 21; x++) if (x * x + y * y <= 441) box(c, 296 + x, 100 + y, 1, 1, x + y > 16 ? '#e4d9b0' : '#fbf3d0');
      [[288, 92, 7, 5], [302, 104, 9, 6], [292, 111, 5, 3], [304, 89, 4, 3]].forEach(([x, y, w, h]) => box(c, x, y, w, h, '#e9dfb8'));
    }
  });
}

// London far away: the clock tower, the dome of St Paul's, church spires, then a row of dark roofs
function skyline(scene, theme, T) {
  tex(scene, 'far' + theme, 360, FAR_H, (c, w, h) => {
    const r = rng(11), B = T.back;
    const spire = (x, base, wid, tall) => { box(c, x - wid / 2, h - base, wid, base, B); for (let i = 0; i < tall; i++) box(c, x - (wid / 2) * (1 - i / tall), h - base - i, Math.max(1, wid * (1 - i / tall)), 1, B); };
    for (let x = 0; x < w; x += 24) box(c, x, h - 105 - r() * 22, 24, 130, B);
    spire(24, 140, 10, 34); spire(222, 134, 12, 40); spire(340, 142, 8, 30);
    // St Paul's
    box(c, 262, h - 132, 56, 132, B); box(c, 272, h - 146, 36, 16, B);
    for (let y = 0; y < 26; y++) { const half = 17 * Math.sqrt(1 - (y / 27) ** 2); box(c, 290 - half, h - 146 - y, half * 2, 1, B); }
    box(c, 287, h - 182, 6, 11, B); box(c, 289, h - 190, 2, 9, B); box(c, 287, h - 187, 6, 1, B); spire(266, 140, 8, 12); spire(314, 140, 8, 12);
    // the clock tower
    box(c, 118, h - 196, 26, 196, B); box(c, 115, h - 200, 32, 5, B); box(c, 115, h - 174, 32, 3, B); box(c, 119, h - 210, 24, 11, B);
    for (let i = 0; i < 30; i++) box(c, 131 - 13 * (1 - i / 30), h - 210 - i, Math.max(1, 26 * (1 - i / 30)), 1, B);
    box(c, 130, h - 246, 2, 8, B);
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 84) box(c, 131 + x, h - 186 + y, 1, 1, x * x + y * y > 62 ? T.front : T.clock);
    box(c, 131, h - 192, 1, 7, T.front); box(c, 131, h - 186, 5, 1, T.front);
    for (let y = h - 164; y < h - 90; y += 12) [122, 128, 134, 140].forEach((x) => box(c, x, y, 1, 8, T.front));
    // near roofs
    let x = 0;
    [46, 38, 54, 42, 50, 44, 52, 34].forEach((wd, i) => {
      const hh = 84 + Math.floor(r() * 26);
      box(c, x, h - hh, wd, hh, T.front);
      for (let k = 0; k < 13; k++) box(c, x + k * 1.6, h - hh - k, wd - k * 3.2, 1, T.front);
      box(c, x + 8, h - hh - 17, 5, 15, T.front);
      for (let wy = h - hh + 7; wy < h - 30; wy += 14) for (let wx = x + 6; wx < x + wd - 6; wx += 10) if (r() > 0.6) box(c, wx, wy, 3, 5, T.lit);
      x += wd;
    });
  });
}

function road(scene, theme, T) {
  tex(scene, 'road' + theme, 360, 640 - GROUND_Y, (c, w, h) => {
    const r = rng(5);
    box(c, 0, 0, w, h, T.road);
    // cobbles grow towards the viewer; neighbouring tones only, so the buttons stay readable
    let y = 25, row = 0;
    [[15, 7], [18, 8], [20, 9], [24, 11], [30, 13], [36, 15], [40, 17], [45, 19], [60, 22], [60, 24]].forEach(([cw, ch]) => {
      for (let x = (row % 2) * (cw / 2) - cw; x < w; x += cw) {
        const v = Math.floor(r() * 4);
        // the first and the last stone of a shifted row are one stone across the seam
        const col = T.stones[row % 2 && (x < 0 || x + cw > w) ? 1 : v];
        box(c, x + 1, y + 1, cw - 2, ch - 2, col); box(c, x + 2, y, cw - 4, ch, col);
        box(c, x + 3, y + 1, cw - 7, 1, T.edge);
      }
      y += ch + 1; row += 1;
    });
    const g = c.createLinearGradient(0, 30, 0, h);
    g.addColorStop(0, `rgba(${T.shade},0)`); g.addColorStop(1, `rgba(${T.shade},0.5)`);
    c.fillStyle = g; c.fillRect(0, 30, w, h - 30);
    // pavement covered with snow, and the kerb with a soft uneven edge
    box(c, 0, 0, w, 14, T.snow[0]);
    for (let x = 0; x < w; x++) {
      const a = (x / 360) * Math.PI * 2, e = 15 + Math.round(Math.sin(a * 5) * 1.3 + Math.sin(a * 13) * 1.2);
      box(c, x, 14, 1, e - 13, T.snow[1]); box(c, x, e + 1, 1, 3, T.snow[2]); box(c, x, e + 4, 1, 5, `rgba(${T.shade},0.6)`);
    }
    for (let i = 0; i < 26; i++) box(c, r() * 350, 4 + r() * 8, 3 + r() * 5, 1, T.snow[1]);
  });
  // snow bank passing close to the viewer
  tex(scene, 'bank' + theme, 360, 40, (c, w, h) => {
    for (let x = 0; x < w; x++) {
      const a = (x / w) * Math.PI * 2, top = Math.round(16 + Math.sin(a * 2) * 6 + Math.sin(a * 5 + 1) * 3.5);
      box(c, x, top, 1, h - top, T.bank[2]); box(c, x, top, 1, 3, T.bank[0]); box(c, x, top + 3, 1, 4, T.bank[1]);
    }
  });
}

// the snowy hill of the main menu; it darkens quickly so the buttons are easy to read
function coverHill(scene) {
  tex(scene, 'hill', 360, 300, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e4ecff'); g.addColorStop(0.12, '#a9b8e6'); g.addColorStop(0.32, '#4b5390'); g.addColorStop(1, '#161a3e');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x++) {
      const top = Math.round(16 - Math.sin((x / w) * Math.PI) * 13 + Math.sin(x / 23) * 1.5);
      c.clearRect(x, 0, 1, top); box(c, x, top, 1, 2, '#ffffff');
    }
  });
  tex(scene, 'dusk', 4, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(8,10,36,0)'); g.addColorStop(0.35, 'rgba(8,10,36,0.6)'); g.addColorStop(1, 'rgba(8,10,36,0.72)');
    c.fillStyle = g; c.fillRect(0, 0, 4, 256);
  });
}

function lights(scene) {
  const soft = (key, w, h, rgb, a) => tex(scene, key, w, h, (c) => {
    c.save(); c.translate(w / 2, h / 2); c.scale(1, h / w);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(-w / 2, -w / 2, w, w); c.restore();
  });
  soft('pool_hd', 150, 56, '255,190,90', 0.6);          // lamp light on the ground
  soft('shadow_hd', 48, 12, '10,12,40', 0.75);
  soft('wisp_hd', 12, 12, '190,220,255', 0.9);
  soft('flake_hd', 8, 8, '255,255,255', 1);             // a snowflake close to the viewer
}

// The page around the canvas continues the sky above and the snow below.
export function paintPage(theme, low, top) {
  const T = THEMES[theme], st = document.documentElement.style;
  st.setProperty('--page-top', top || T.sky[0]); st.setProperty('--page-low', low || T.bank[2]);
}

export function buildHdTextures(scene) {
  scrooge(scene);
  for (let i = 0; i < GHOST_FRAMES; i++) {
    tex(scene, 'hp' + i, 64, 76, (c, w, h) => { ghostPresentFrame(c, i); finish(c, w, h, { rim: [255, 226, 150], line: [34, 16, 30] }); });
    tex(scene, 'hf' + i, 68, 86, (c, w, h) => { ghostFutureFrame(c, i); finish(c, w, h, { rim: [120, 140, 215], line: [52, 62, 104] }); });
    tex(scene, 'hg' + i, 60, 60, (c) => ghostFrame(c, i));
  }
  Object.entries(THEMES).forEach(([theme, T]) => { sky(scene, theme, T); skyline(scene, theme, T); road(scene, theme, T); });
  coverHill(scene);
  lights(scene);
}
