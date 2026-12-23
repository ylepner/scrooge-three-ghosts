// All pixel art is generated in code: no image files needed.
import Phaser from 'phaser';

const NEAREST = Phaser.Textures.FilterMode.NEAREST;

export const PAL = {
  burgundy: '#6b1a2b', deepBurgundy: '#3d0f1b', green: '#1f4d3a', gold: '#d4a72c',
  cream: '#f3e6c4', midnight: '#0e1330', snow: '#f4f8ff',
};

function canvasTex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  draw(tex.context, w, h);
  tex.refresh();
  tex.setFilter(NEAREST);
}

function pixels(scene, key, rows, pal) {
  canvasTex(scene, key, rows[0].length, rows.length, (c) => {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(x, y, 1, 1); }
    }));
  });
}

// tiny deterministic random so textures look the same on every load
function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function props(scene) {
  pixels(scene, 'crate', [
    'WWWWWWWWWWWWWW', 'BBBBBBBBBBBBBB', 'BDBBBBBBBBBBDB', 'BBDBBBBBBBBDBB', 'BBBDBBBBBBDBBB', 'BBBBDBBBBDBBBB',
    'BBBBBDBBDBBBBB', 'BBBBBBDDBBBBBB', 'BBBBBDBBDBBBBB', 'BBBBDBBBBDBBBB', 'BBBDBBBBBBDBBB', 'BBDBBBBBBBBDBB', 'BDBBBBBBBBBBDB', 'DDDDDDDDDDDDDD',
  ], { W: '#f4f8ff', B: '#9a6a34', D: '#5e3d1a' });
  pixels(scene, 'barrel', [
    '..WWWWWWWW..', '.BBBBBBBBBB.', '.BBBBBBBBBB.', 'GGGGGGGGGGGG', '.BBBBBBBBBB.', 'BBBBBBBBBBBB',
    'BBBBBBBBBBBB', 'BBBBBBBBBBBB', 'GGGGGGGGGGGG', '.BBBBBBBBBB.', '.BBBBBBBBBB.', '..DDDDDDDD..',
  ], { W: '#f4f8ff', B: '#7a4a26', G: '#40424c', D: '#4a2c14' });
  pixels(scene, 'drift', [
    '......WWWW......', '....WWWWWWWW....', '..WWWWWWWWWWWW..', '.WWWWWWWWWWWWWW.', 'WWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWW', 'bbbbbbbbbbbbbbbb',
  ], { W: '#ffffff', b: '#b9c7e6' });
  pixels(scene, 'coin', [
    '..GGGG..', '.GYYYYG.', 'GYYGGYYG', 'GYGYYGYG', 'GYGYYGYG', 'GYYGGYYG', '.GYYYYG.', '..GGGG..',
  ], { G: '#a67c00', Y: '#ffd84a' });
  pixels(scene, 'flake', ['W'], { W: '#ffffff' });
  pixels(scene, 'spark', ['.W.', 'WWW', '.W.'], { W: '#fff3b0' });
}

function glow(scene) {
  canvasTex(scene, 'glow', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,214,120,0.9)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
  canvasTex(scene, 'glowBlue', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(170,210,255,0.85)');
    g.addColorStop(1, 'rgba(170,210,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
}

// ---------- backgrounds (360 wide tiles that repeat seamlessly) ----------
export const GROUND_Y = 470;

const PAST_HOUSES = [
  { w: 80, brick: '#5b1a2e', trim: '#d4a72c' }, { w: 70, brick: '#2d4a3c', trim: '#f3e6c4' },
  { w: 90, brick: '#6b2a1c', trim: '#d4a72c' }, { w: 60, brick: '#3a2a52', trim: '#f3e6c4' }, { w: 60, brick: '#5b1a2e', trim: '#d4a72c' },
];
export const PRESENT_HOUSES = [
  { w: 80, brick: '#c9453f', trim: '#fff2cf' }, { w: 70, brick: '#2f9e6a', trim: '#fff2cf' },
  { w: 90, brick: '#e0a23a', trim: '#fff7e0' }, { w: 60, brick: '#3f7fd0', trim: '#fff2cf' }, { w: 60, brick: '#a14fb0', trim: '#fff2cf' },
];

function nearStreet(scene, key = 'near', houses = PAST_HOUSES, festive = false, litCol = '#ffcf5a', litChance = 0.75) {
  canvasTex(scene, key, 360, 220, (c) => {
    const r = rng(23);
    let x = 0;
    houses.forEach((h, hi) => {
      const top = 40 + Math.floor(r() * 40);
      c.fillStyle = h.brick; c.fillRect(x, top, h.w, 220 - top);
      // brick pattern
      c.fillStyle = 'rgba(0,0,0,0.18)';
      for (let by = top + 4; by < 220; by += 6) for (let bx = x + ((by / 6) % 2 ? 0 : 5); bx < x + h.w; bx += 10) c.fillRect(bx, by, 1, 6);
      for (let by = top + 4; by < 220; by += 6) c.fillRect(x, by, h.w, 1);
      // snowy roof
      c.fillStyle = '#f4f8ff'; c.fillRect(x - 2, top - 5, h.w + 4, 6);
      c.fillStyle = '#cfdcf3'; c.fillRect(x - 2, top, h.w + 4, 2);
      // chimney
      c.fillStyle = '#3a1820'; c.fillRect(x + 10 + hi * 3, top - 18, 9, 14);
      c.fillStyle = '#f4f8ff'; c.fillRect(x + 9 + hi * 3, top - 21, 11, 4);
      // windows
      for (let wy = top + 14; wy < 150; wy += 34) {
        for (let wx = x + 10; wx < x + h.w - 18; wx += 26) {
          const lit = r() < litChance;
          c.fillStyle = h.trim; c.fillRect(wx - 2, wy - 2, 18, 22);
          c.fillStyle = lit ? litCol : '#10142a'; c.fillRect(wx, wy, 14, 18);
          if (lit) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(wx + 2, wy + 2, 4, 6); }
          c.fillStyle = h.trim; c.fillRect(wx + 6, wy, 2, 18); c.fillRect(wx, wy + 8, 14, 2);
          c.fillStyle = '#f4f8ff'; c.fillRect(wx - 2, wy + 20, 18, 2);
        }
      }
      if (festive) {
        // string of coloured lights sagging between two points under the roof edge, plus a green swag
        const cols = ['#ff4d4d', '#ffd84a', '#4dff88', '#4db8ff', '#ff7ad9'];
        for (let i = 0; i <= h.w - 8; i += 6) {
          const sag = Math.round(Math.sin((i / (h.w - 8)) * Math.PI) * 5);
          c.fillStyle = '#1f6a3a'; c.fillRect(x + 4 + i, top + 6 + sag, 6, 2);
          c.fillStyle = cols[(i / 6 + hi) % cols.length | 0]; c.fillRect(x + 6 + i, top + 8 + sag, 3, 3);
        }
      }
      // door with wreath
      const dx = x + Math.floor(h.w / 2) - 7;
      c.fillStyle = '#2a140c'; c.fillRect(dx, 168, 14, 52);
      c.fillStyle = h.trim; c.fillRect(dx - 1, 166, 16, 2);
      c.fillStyle = '#1f6a3a'; c.fillRect(dx + 3, 178, 8, 8); c.fillStyle = '#6b1a2b'; c.fillRect(dx + 6, 185, 2, 2);
      c.fillStyle = '#d4a72c'; c.fillRect(dx + 11, 196, 2, 2);
      x += h.w;
    });
  });
  // gas lamp (post + lantern), placed separately so it can be repeated
  pixels(scene, 'lamp', [
    '..YY..', '.YWWY.', '.YWWY.', '.YWWY.', '..KK..', '..KK..', '..KK..', '..KK..', '..KK..', '..KK..', '..KK..', '..KK..', '..KK..',
    '..KK..', '..KK..', '..KK..', '..KK..', '..KK..', '..KK..', '.KKKK.', '.KKKK.', 'KKKKKK',
  ], { Y: '#a67c00', W: '#fff3b0', K: '#1f2030' });
}

export function buildTextures(scene) {
  props(scene);
  glow(scene);
  nearStreet(scene);
  // ---- Christmas Present: warm, colourful, festive ----
  nearStreet(scene, 'near_p', PRESENT_HOUSES, true);
  nearStreet(scene, 'near_pd', PRESENT_HOUSES, false, '#ffcf5a', 0);   // the same houses, dark and undecorated
  // ---- Christmas Yet to Come: dark, cold, foggy ----
  nearStreet(scene, 'near_f', FUTURE_HOUSES, false, '#5f7fb0', 0.2);
  graveArt(scene);
  joyArt(scene);
  iconArt(scene);
  iconArt2(scene);
  canvasTex(scene, 'qbox', 16, 16, (c) => {
    R(c, 0, 0, 16, 16, '#5a3a00'); R(c, 1, 1, 14, 14, '#ffd84a'); R(c, 1, 1, 14, 2, '#fff3a0'); R(c, 1, 1, 2, 14, '#fff3a0'); R(c, 13, 3, 2, 12, '#d49a1a'); R(c, 3, 13, 12, 2, '#d49a1a');
    [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([x, y]) => R(c, x, y, 1, 1, '#8a5a00'));
    c.fillStyle = '#7a1a2b';
    [[6, 4, 4, 1], [5, 5, 2, 2], [9, 5, 2, 3], [8, 8, 2, 1], [7, 9, 2, 2], [7, 12, 2, 1]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
  });
  canvasTex(scene, 'fog', 160, 56, (c) => {
    c.save(); c.translate(80, 28); c.scale(1, 0.35);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 80);
    g.addColorStop(0, 'rgba(190,205,235,0.55)'); g.addColorStop(1, 'rgba(190,205,235,0)');
    c.fillStyle = g; c.fillRect(-80, -80, 160, 160); c.restore();
  });
}

// ---------- pixel illustrations for the bonus words (32x32, drawn pixel by pixel) ----------
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const D = (c, cx, cy, r, col) => { c.fillStyle = col; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) c.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1); };
const E = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.05) c.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1); };
// a leaf lying along an angle (degrees), widest in the middle
const leaf = (c, x, y, len, wid, ang, col, vein) => {
  const a = (ang * Math.PI) / 180;
  for (let t = 0; t <= len; t += 0.5) {
    const w = Math.max(0.6, Math.sin((Math.PI * t) / len) * wid);
    D(c, x + Math.cos(a) * t, y + Math.sin(a) * t, Math.round(w), col);
  }
  if (vein) { c.fillStyle = vein; for (let t = 1; t < len - 1; t += 1) c.fillRect(Math.round(x + Math.cos(a) * t), Math.round(y + Math.sin(a) * t), 1, 1); }
};

function iconArt(scene) {
  const icon = (word, draw) => canvasTex(scene, 'ic_' + word, 32, 32, (c) => draw(c));

  icon('turkey', (c) => {
    E(c, 16, 25, 15, 5, '#c9c9d8'); E(c, 16, 24, 13, 4, '#f4f4fb');
    E(c, 5, 16, 3, 5, '#a0561a'); R(c, 3, 20, 2, 4, '#fff6dc'); D(c, 3, 25, 1, '#fff6dc'); D(c, 5, 25, 1, '#fff6dc');
    E(c, 27, 16, 3, 5, '#a0561a'); R(c, 27, 20, 2, 4, '#fff6dc'); D(c, 26, 25, 1, '#fff6dc'); D(c, 28, 25, 1, '#fff6dc');
    E(c, 16, 16, 10, 8, '#b5651d'); E(c, 16, 19, 9, 5, '#8a4a14'); E(c, 13, 12, 5, 3, '#e09a48'); E(c, 20, 13, 3, 2, '#d98a3a');
    D(c, 6, 27, 1, '#2f9e4a'); D(c, 10, 28, 1, '#2f9e4a'); D(c, 25, 28, 1, '#2f9e4a'); D(c, 28, 27, 1, '#d8322e'); D(c, 21, 28, 1, '#d8322e');
  });

  icon('wreath', (c) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 16, y - 15);
      if (d > 8 && d < 14) { c.fillStyle = ((x * 7 + y * 13) % 5 < 2) ? '#2c8a45' : ((x + y) % 3 ? '#1f6a35' : '#3fae5c'); c.fillRect(x, y, 1, 1); }
    }
    [[8, 9], [24, 10], [6, 20], [26, 21], [16, 2], [14, 28]].forEach(([x, y]) => { D(c, x, y, 1, '#d8322e'); c.fillStyle = '#ff8a8a'; c.fillRect(x - 1, y - 1, 1, 1); });
    E(c, 11, 27, 5, 3, '#d8322e'); E(c, 21, 27, 5, 3, '#d8322e'); D(c, 16, 27, 2, '#a01820');
    R(c, 12, 29, 3, 3, '#d8322e'); R(c, 17, 29, 3, 3, '#d8322e');
  });

  icon('gingerbread', (c) => {
    const B = '#b5651d', S = '#8a4a14';
    D(c, 16, 7, 5, S); D(c, 16, 7, 4, B);
    R(c, 10, 12, 12, 11, B); R(c, 3, 12, 26, 4, B); D(c, 3, 14, 2, B); D(c, 29, 14, 2, B);
    R(c, 10, 22, 5, 9, B); R(c, 17, 22, 5, 9, B); D(c, 12, 31, 2, B); D(c, 19, 31, 2, B);
    c.fillStyle = '#fff6dc';
    R(c, 3, 12, 3, 1, '#fff6dc'); R(c, 26, 12, 3, 1, '#fff6dc'); R(c, 10, 29, 5, 1, '#fff6dc'); R(c, 17, 29, 5, 1, '#fff6dc');
    for (let x = 11; x < 22; x += 2) { c.fillRect(x, 12, 1, 1); c.fillRect(x + 1, 13, 1, 1); }
    D(c, 16, 16, 1, '#d8322e'); D(c, 16, 20, 1, '#2f9e4a'); R(c, 14, 6, 1, 2, '#222'); R(c, 18, 6, 1, 2, '#222');
    R(c, 14, 9, 5, 1, '#fff6dc'); R(c, 13, 8, 1, 1, '#fff6dc'); R(c, 19, 8, 1, 1, '#fff6dc');
  });

  icon('candle', (c) => {
    D(c, 16, 7, 9, 'rgba(255,216,74,0.22)'); D(c, 16, 7, 6, 'rgba(255,230,120,0.28)');
    R(c, 8, 29, 16, 3, '#a67c00'); R(c, 10, 27, 12, 3, '#d4a72c'); E(c, 16, 27, 8, 2, '#ffd84a');
    R(c, 12, 12, 8, 16, '#fff6dc'); R(c, 17, 12, 3, 16, '#e3d4a6'); R(c, 12, 14, 1, 5, '#fffdf0'); R(c, 18, 13, 2, 5, '#f1e6bd');
    E(c, 16, 12, 4, 1, '#fffdf0');
    E(c, 16, 6, 2, 5, '#ff9a2a'); E(c, 16, 7, 2, 3, '#ffd84a'); E(c, 16, 8, 1, 2, '#fff8c0'); R(c, 16, 10, 1, 3, '#333');
  });

  icon('stocking', (c) => {
    const shape = (col, dx = 0, dy = 0) => {
      R(c, 12 + dx, 6 + dy, 10, 14, col); R(c, 12 + dx, 16 + dy, 15, 8, col); E(c, 25 + dx, 20 + dy, 3, 4, col); R(c, 12 + dx, 22 + dy, 14, 3, col);
    };
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => shape('#6a0e18', dx, dy));
    shape('#d8322e');
    R(c, 12, 6, 2, 16, '#ee6a62'); R(c, 19, 6, 3, 14, '#a01820');
    R(c, 22, 16, 6, 8, '#2f9e4a'); R(c, 12, 19, 4, 5, '#2f9e4a');
    R(c, 22, 16, 6, 1, '#3fae5c'); R(c, 12, 19, 4, 1, '#3fae5c');
    // fluffy white cuff with a grey edge
    R(c, 9, 2, 16, 7, '#9aa6c0'); R(c, 10, 3, 14, 5, '#ffffff'); R(c, 10, 7, 14, 1, '#dfe6f4');
    [[11, 3], [15, 4], [19, 3], [22, 5]].forEach(([x, y]) => R(c, x, y, 2, 1, '#e8eef9'));
    R(c, 23, 0, 4, 4, '#a67c00'); R(c, 24, 1, 2, 2, '#ffd84a');
  });

  icon('carol', (c) => {
    R(c, 4, 3, 24, 26, '#d4a72c'); R(c, 5, 4, 22, 24, '#fff6dc'); R(c, 15, 4, 1, 24, '#e3d4a6');
    for (let y = 9; y <= 21; y += 3) R(c, 7, y, 18, 1, '#7a6a4a');
    D(c, 11, 22, 2, '#222'); R(c, 13, 9, 1, 13, '#222');
    D(c, 22, 19, 2, '#222'); R(c, 24, 7, 1, 13, '#222'); R(c, 13, 9, 12, 2, '#222');
    leaf(c, 23, 4, 7, 2, 200, '#1f7a3a'); leaf(c, 23, 4, 7, 2, 140, '#2c8a45'); D(c, 21, 6, 1, '#d8322e');
  });

  icon('holly', (c) => {
    leaf(c, 16, 22, 15, 4, 215, '#1f7a3a', '#3fae5c'); leaf(c, 16, 22, 15, 4, 325, '#2c8a45', '#52c070');
    leaf(c, 16, 22, 11, 3, 270, '#1f6a35', '#3fae5c');
    c.fillStyle = '#1f7a3a'; [[6, 12], [9, 8], [24, 12], [22, 8], [13, 7], [18, 7]].forEach(([x, y]) => c.fillRect(x, y, 2, 2));
    D(c, 14, 22, 3, '#d8322e'); D(c, 19, 23, 3, '#d8322e'); D(c, 16, 26, 3, '#d8322e');
    c.fillStyle = '#ff9a9a'; c.fillRect(13, 21, 1, 1); c.fillRect(18, 22, 1, 1); c.fillRect(15, 25, 1, 1);
  });

  icon('mistletoe', (c) => {
    R(c, 15, 0, 2, 8, '#d8322e'); E(c, 12, 2, 3, 2, '#d8322e'); E(c, 20, 2, 3, 2, '#d8322e'); D(c, 16, 2, 1, '#a01820');
    R(c, 15, 8, 2, 5, '#5f8a3a');
    [[200, 7], [-20, 7], [235, 9], [-55, 9], [170, 10], [10, 10]].forEach(([ang, len], i) => leaf(c, 16, 11, len + 3, 2, ang, i % 2 ? '#6fb85f' : '#4a9a4a', '#2f6a2a'));
    [[14, 17], [18, 17], [16, 20], [12, 21], [20, 21]].forEach(([x, y]) => { D(c, x, y, 2, '#9aa6c0'); D(c, x, y, 1, '#ffffff'); c.fillStyle = '#e8eef9'; c.fillRect(x - 1, y - 1, 1, 1); });
  });

  icon('tinsel', (c) => {
    const cols = ['#e8e8ff', '#ffd84a', '#ff4d4d', '#4db8ff'];
    [0, 1, 2].forEach((s) => {
      for (let x = 0; x < 32; x++) {
        const y = 7 + s * 8 + Math.sin(x / 3 + s) * 3;
        D(c, x, y, 1, cols[(x + s) % cols.length]);
        if ((x + s * 3) % 7 === 0) { c.fillStyle = '#ffffff'; c.fillRect(x, Math.round(y) - 3, 1, 1); c.fillRect(x - 1, Math.round(y) - 2, 3, 1); c.fillRect(x, Math.round(y) - 1, 1, 1); }
      }
    });
    D(c, 2, 8, 2, '#ffd84a'); D(c, 30, 24, 2, '#ffd84a');
  });
}

// ---------- ten more pictures for the bonus words
function iconArt2(scene) {
  const icon = (id, draw) => canvasTex(scene, 'ic_' + id, 32, 32, (c) => draw(c));
  icon('candycane', (c) => {
    const put = (x, y) => { c.fillStyle = ((x + y) >> 1) % 2 === 0 ? '#d8322e' : '#ffffff'; c.fillRect(x, y, 1, 1); };
    for (let y = 11; y < 31; y++) for (let x = 12; x < 18; x++) put(x, y);
    for (let y = 0; y <= 11; y++) for (let x = 12; x < 32; x++) {
      const r = Math.hypot(x + 0.5 - 22.5, y + 0.5 - 11);
      if (r >= 5 && r <= 11 && x + 0.5 <= 22.5 + 11) put(x, y);
    }
    c.fillStyle = 'rgba(255,255,255,0.4)'; for (let y = 12; y < 30; y++) c.fillRect(13, y, 1, 1);
    leaf(c, 15, 14, 6, 2, 150, '#1f7a3a'); leaf(c, 15, 14, 6, 2, 30, '#2c8a45'); D(c, 15, 14, 2, '#d8322e');
  });

  icon('bauble', (c) => {
    R(c, 14, 2, 4, 4, '#d4a72c'); R(c, 15, 0, 2, 3, '#a67c00');
    D(c, 16, 19, 12, '#a01820'); D(c, 16, 19, 11, '#d8322e');
    R(c, 6, 17, 21, 3, '#ffd84a'); R(c, 8, 21, 17, 1, '#ffd84a');
    for (let x = 8; x < 26; x += 4) { D(c, x + 1, 26, 1, '#ffd84a'); }
    E(c, 11, 13, 3, 4, '#ff8a80'); D(c, 10, 11, 1, '#ffffff');
  });

  icon('pudding', (c) => {
    E(c, 16, 28, 14, 3, '#e8e8f4'); R(c, 4, 26, 24, 2, '#c9c9d8');
    E(c, 16, 19, 11, 9, '#4a2a1a'); E(c, 13, 16, 5, 4, '#6a3f27');
    [[10, 20], [20, 22], [16, 16], [22, 17], [12, 24]].forEach(([x, y]) => R(c, x, y, 2, 2, '#2a140c'));
    E(c, 16, 11, 11, 4, '#ffffff'); R(c, 6, 11, 20, 3, '#ffffff'); R(c, 5, 14, 3, 4, '#ffffff'); R(c, 13, 14, 3, 6, '#ffffff'); R(c, 22, 14, 4, 5, '#ffffff'); R(c, 9, 14, 2, 3, '#e3ecff');
    leaf(c, 16, 9, 6, 2, 215, '#1f7a3a'); leaf(c, 16, 9, 6, 2, 325, '#2c8a45');
    D(c, 15, 8, 1, '#d8322e'); D(c, 18, 8, 1, '#d8322e'); D(c, 16, 6, 1, '#d8322e');
  });

  icon('reindeer', (c) => {
    c.fillStyle = '#d9c9a0';
    [[9, 9, 6], [23, 9, 6]].forEach(([x, y, h]) => { R(c, x, y - h, 2, h + 3, '#d9c9a0'); });
    R(c, 4, 4, 2, 6, '#d9c9a0'); R(c, 6, 1, 2, 5, '#d9c9a0'); R(c, 26, 4, 2, 6, '#d9c9a0'); R(c, 24, 1, 2, 5, '#d9c9a0'); R(c, 6, 5, 4, 2, '#d9c9a0'); R(c, 22, 5, 4, 2, '#d9c9a0');
    E(c, 7, 13, 3, 2, '#8a5a30'); E(c, 25, 13, 3, 2, '#8a5a30');
    E(c, 16, 17, 8, 10, '#8a5a30'); R(c, 11, 12, 10, 6, '#8a5a30'); E(c, 16, 24, 5, 5, '#c89a6a');
    R(c, 12, 15, 2, 2, '#fff6dc'); R(c, 19, 15, 2, 2, '#fff6dc'); R(c, 13, 16, 1, 1, '#222'); R(c, 20, 16, 1, 1, '#222');
    D(c, 16, 26, 3, '#d8322e'); D(c, 15, 25, 1, '#ff9a9a'); R(c, 13, 28, 6, 1, '#6b4423');
  });

  icon('cocoa', (c) => {
    [11, 16, 21].forEach((x, i) => { c.fillStyle = 'rgba(220,230,250,0.65)'; for (let y = 0; y < 8; y++) c.fillRect(x + Math.round(Math.sin(y / 1.5 + i) * 1.5), 1 + y, 2, 1); });
    R(c, 5, 12, 20, 16, '#f4f4fb'); R(c, 5, 12, 3, 16, '#ffffff'); R(c, 22, 12, 3, 16, '#c9c9d8'); E(c, 15, 28, 10, 2, '#c9c9d8');
    for (let y = 16; y < 28; y += 4) R(c, 5, y, 20, 2, '#d8322e');
    R(c, 25, 15, 4, 2, '#f4f4fb'); R(c, 28, 15, 2, 9, '#f4f4fb'); R(c, 25, 22, 4, 2, '#f4f4fb'); R(c, 26, 17, 1, 5, 'rgba(0,0,0,0)');
    E(c, 15, 12, 10, 2, '#6a3a1e'); E(c, 15, 12, 8, 1, '#8a5230');
    D(c, 11, 10, 3, '#ffffff'); D(c, 17, 9, 3, '#ffffff'); D(c, 21, 11, 2, '#ffffff'); R(c, 12, 8, 1, 1, '#e3ecff');
  });

  icon('icicle', (c) => {
    R(c, 0, 2, 32, 5, '#8a4a34'); R(c, 0, 5, 32, 2, '#6b3626');
    R(c, 0, 0, 32, 4, '#ffffff'); for (let x = 0; x < 32; x += 7) E(c, x + 3, 4, 3, 2, '#ffffff');
    [[4, 13, 2], [11, 20, 3], [19, 24, 3], [27, 12, 2]].forEach(([x, len, r]) => {
      for (let y = 0; y < len; y++) { const w = Math.max(0, Math.round(r * (1 - y / len))); R(c, x - w - 1, 6 + y, w * 2 + 3, 1, '#4a8fd0'); R(c, x - w, 6 + y, w * 2 + 1, 1, '#a9dcff'); R(c, x - w, 6 + y, 1, 1, '#ffffff'); }
    });
    D(c, 19, 31, 0, '#4a8fd0'); R(c, 11, 28, 1, 2, '#4a8fd0');
  });

  icon('sleigh', (c) => {
    D(c, 11, 8, 5, '#6b4423'); D(c, 11, 8, 4, '#a8743c'); R(c, 9, 2, 5, 3, '#d8322e');
    R(c, 17, 7, 8, 8, '#2f9e4a'); R(c, 20, 7, 2, 8, '#ffd84a'); R(c, 17, 9, 8, 1, '#ffd84a');
    R(c, 3, 8, 4, 8, '#a01820'); R(c, 2, 6, 5, 3, '#ffd84a');
    R(c, 3, 13, 24, 9, '#d8322e'); R(c, 3, 19, 24, 3, '#a01820'); R(c, 3, 13, 24, 2, '#ffd84a');
    R(c, 25, 9, 3, 10, '#d8322e'); R(c, 27, 6, 3, 6, '#d8322e'); R(c, 26, 5, 4, 2, '#ffd84a');
    D(c, 10, 18, 1, '#ffd84a'); D(c, 15, 18, 1, '#ffd84a'); D(c, 20, 18, 1, '#ffd84a');
    R(c, 7, 22, 2, 5, '#8a5a30'); R(c, 21, 22, 2, 5, '#8a5a30');
    R(c, 1, 27, 27, 2, '#a67c00'); R(c, 28, 25, 2, 3, '#a67c00'); R(c, 29, 21, 2, 5, '#a67c00');
  });

  icon('chestnuts', (c) => {
    const nut = (x, y) => {
      D(c, x, y, 6, '#3d1a0c'); D(c, x, y, 5, '#8a3a1a'); R(c, x - 1, y - 8, 2, 3, '#3d1a0c');
      E(c, x, y + 4, 4, 1, '#d9b98a'); E(c, x - 2, y - 2, 1, 2, '#d98a5a'); R(c, x + 3, y - 2, 1, 4, '#6a2810');
    };
    E(c, 16, 27, 15, 4, '#3a3a48'); E(c, 16, 26, 13, 3, '#5a5a6c');
    nut(9, 20); nut(23, 20); nut(16, 13);
    R(c, 5, 8, 1, 4, '#dfe6f4'); R(c, 6, 5, 1, 3, '#dfe6f4'); R(c, 26, 8, 1, 4, '#dfe6f4'); R(c, 25, 5, 1, 3, '#dfe6f4');
  });

  icon('garland', (c) => {
    const at = (x) => 8 + Math.round(14 * (1 - ((x - 16) / 16) ** 2));
    for (let x = 0; x < 32; x += 1) { D(c, x, at(x), 3, x % 3 ? '#1f7a3a' : '#2c8a45'); }
    for (let x = 1; x < 32; x += 3) { R(c, x, at(x) - 4, 1, 3, '#52c070'); R(c, x + 1, at(x) + 2, 1, 3, '#3fae5c'); }
    [[4, '#ffd84a'], [10, '#d8322e'], [16, '#4db8ff'], [22, '#ffd84a'], [28, '#d8322e']].forEach(([x, col]) => { D(c, x, at(x) + 1, 2, col); R(c, x - 1, at(x), 1, 1, '#ffffff'); });
    [2, 29].forEach((x) => { E(c, x - 2, 6, 3, 2, '#d8322e'); E(c, x + 3, 6, 3, 2, '#d8322e'); R(c, x - 2, 8, 2, 6, '#a01820'); R(c, x + 2, 8, 2, 6, '#a01820'); D(c, x, 6, 1, '#ffd84a'); });
  });

  icon('eggnog', (c) => {
    R(c, 7, 8, 16, 21, '#b9d4ea'); R(c, 8, 9, 14, 17, '#ffe9ae'); R(c, 19, 9, 3, 17, '#f0cf85'); R(c, 9, 12, 2, 12, '#fffbe8'); R(c, 8, 27, 14, 1, '#e4f2ff');
    R(c, 23, 12, 4, 2, '#b9d4ea'); R(c, 26, 13, 2, 10, '#b9d4ea'); R(c, 23, 22, 4, 2, '#b9d4ea');
    E(c, 15, 8, 8, 3, '#ffffff'); D(c, 11, 6, 3, '#ffffff'); D(c, 17, 5, 3, '#ffffff'); R(c, 9, 9, 13, 1, '#e8e0cc');
    [[10, 5], [14, 6], [17, 4], [19, 7], [12, 8]].forEach(([x, y]) => R(c, x, y, 1, 1, '#a0561a'));
    for (let y = 0; y < 8; y++) R(c, 22 - Math.round(y / 2), y, 2, 1, y % 4 < 2 ? '#8a4a14' : '#b5651d');
  });

  icon('mincepie', (c) => {
    E(c, 16, 27, 15, 4, '#c9c9d8'); E(c, 16, 26, 13, 3, '#f4f4fb');
    for (let y = 0; y < 10; y++) { const w = 12 - Math.round(y / 3); R(c, 16 - w, 16 + y, w * 2 + 1, 1, '#c07a30'); }
    for (let x = 6; x < 28; x += 4) R(c, x, 17, 1, 8, '#8f5418');
    E(c, 16, 14, 14, 6, '#8f5418'); E(c, 16, 13, 14, 6, '#e0a04c'); E(c, 16, 13, 11, 4, '#6a2020');
    [[10, 12], [22, 12], [12, 15], [20, 15], [16, 10]].forEach(([x, y]) => D(c, x, y, 1, '#a83a3a'));
    R(c, 14, 8, 5, 11, '#f0bc6a'); R(c, 9, 11, 15, 4, '#f0bc6a'); R(c, 12, 9, 9, 8, '#f0bc6a');
    [[13, 10], [18, 11], [15, 14], [20, 13], [11, 12], [17, 16]].forEach(([x, y]) => R(c, x, y, 1, 1, '#ffffff'));
    leaf(c, 27, 24, 5, 1, 200, '#1f7a3a'); D(c, 28, 25, 1, '#d8322e');
  });

  icon('nutcracker', (c) => {
    R(c, 11, 0, 11, 6, '#22264a'); R(c, 10, 5, 13, 2, '#ffd84a'); R(c, 15, 1, 3, 3, '#ffd84a');
    R(c, 11, 7, 11, 8, '#ffd2a6'); R(c, 9, 7, 2, 7, '#ffffff'); R(c, 22, 7, 2, 7, '#ffffff');
    R(c, 13, 8, 2, 2, '#222'); R(c, 18, 8, 2, 2, '#222'); R(c, 16, 9, 1, 2, '#e09a78'); R(c, 12, 11, 9, 1, '#5a3a20');
    R(c, 13, 12, 7, 2, '#ffffff'); R(c, 15, 12, 1, 2, '#9a9aa8'); R(c, 17, 12, 1, 2, '#9a9aa8'); R(c, 14, 14, 5, 3, '#ffffff');
    R(c, 10, 16, 13, 8, '#d8322e'); R(c, 14, 16, 5, 2, '#ffffff'); R(c, 16, 18, 1, 6, '#ffd84a'); R(c, 12, 19, 3, 1, '#ffd84a'); R(c, 18, 19, 3, 1, '#ffd84a');
    R(c, 6, 16, 4, 9, '#a01820'); R(c, 23, 16, 4, 9, '#a01820'); R(c, 5, 15, 5, 2, '#ffd84a'); R(c, 23, 15, 5, 2, '#ffd84a'); R(c, 6, 25, 4, 2, '#ffd2a6'); R(c, 23, 25, 4, 2, '#ffd2a6');
    R(c, 10, 23, 13, 2, '#22264a'); R(c, 11, 25, 5, 5, '#ffffff'); R(c, 17, 25, 5, 5, '#ffffff'); R(c, 10, 28, 6, 4, '#222'); R(c, 17, 28, 6, 4, '#222');
  });

  icon('chimney', (c) => {
    [[17, 6, 3], [21, 3, 3], [14, 3, 2], [25, 1, 2]].forEach(([x, y, r]) => D(c, x, y, r, 'rgba(225,232,248,0.9)'));
    R(c, 9, 12, 14, 18, '#7a3626');
    for (let y = 13; y < 28; y += 3) for (let x = (y % 2) ? 9 : 6; x < 23; x += 5) { const l = Math.max(9, x), r = Math.min(23, x + 4); if (r > l) R(c, l, y, r - l, 2, '#c0563a'); }
    R(c, 7, 9, 18, 4, '#8a4030'); R(c, 7, 7, 18, 3, '#ffffff'); R(c, 8, 10, 3, 2, '#ffffff'); R(c, 18, 10, 4, 1, '#ffffff'); R(c, 12, 7, 8, 1, '#3a2420');
    for (let y = 0; y < 9; y++) R(c, 0, 23 + y, 32, 1, y < 4 ? '#ffffff' : '#dfe8fa');
    for (let x = 1; x < 32; x += 6) E(c, x + 2, 23, 3, 1, '#ffffff'); R(c, 0, 30, 32, 2, '#6b4a5a');
  });
}

// ---------- bonus round: bright Christmas morning, rooftops, sleigh, gifts ----------
function joyArt(scene) {
  pixels(scene, 'star', ['.....YY.....', '.....YY.....', '....YYYY....', 'YYYYYWYYYYYY', '.YYYYYYYYYY.', '..YYYYYYYY..', '...YYYYYY...', '..YYYYYYYY..', '..YYY..YYY..', '.YYY....YYY.', '.YY......YY.'], { Y: '#ffd84a', W: '#fff8c0' });
  const gifts = [['#d8322e', '#ffd84a'], ['#1f8a4a', '#d8322e'], ['#3f7fd0', '#ffffff'], ['#a14fb0', '#ffd84a']];
  gifts.forEach(([B, R], i) => pixels(scene, 'gift' + i, [
    '...RRRR...', '..R.RR.R..', 'BBBBRRBBBB', 'BBBBRRBBBB', 'RRRRRRRRRR', 'BBBBRRBBBB', 'BBBBRRBBBB', 'BBBBRRBBBB', 'BBBBRRBBBB', 'dddddddddd',
  ], { B, R, d: 'rgba(0,0,0,0.3)' }));
  canvasTex(scene, 'sleigh', 46, 24, (c) => {
    c.fillStyle = '#9a1f22'; c.beginPath(); c.moveTo(4, 8); c.lineTo(36, 8); c.lineTo(41, 1); c.lineTo(45, 3); c.lineTo(40, 15); c.lineTo(4, 15); c.fill();
    c.fillStyle = '#d8322e'; c.fillRect(4, 8, 33, 4);
    c.fillStyle = '#ffd84a'; c.fillRect(4, 13, 36, 2);
    c.fillStyle = '#d4a72c'; c.fillRect(10, 15, 2, 6); c.fillRect(30, 15, 2, 6);
    c.strokeStyle = '#d4a72c'; c.lineWidth = 2; c.beginPath(); c.moveTo(1, 22); c.lineTo(38, 22); c.quadraticCurveTo(46, 22, 45, 14); c.stroke();
  });
  canvasTex(scene, 'cloud', 80, 28, (c) => {
    c.fillStyle = 'rgba(255,255,255,0.92)';
    [[16, 18, 12], [30, 13, 14], [46, 17, 12], [60, 19, 9]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    c.fillRect(12, 18, 54, 9);
  });
  pixels(scene, 'xtree', [
    '.......YY.......', '......GGGG......', '.....GGRGGG.....', '....GGGGGGGG....', '...GGGBGGGGGG...', '..GGGGGGGGRGGG..', '.....GGGGGG.....', '....GGGGGBGGG...', '...GGRGGGGGGGG..',
    '..GGGGGGGGGBGGG.', '.GGBGGGGGGGGGGGG', '......TTTT......', '......TTTT......',
  ], { Y: '#ffd84a', G: '#1f7a3a', R: '#ff4d4d', B: '#4db8ff', T: '#6a4020' });
  // five rooftops: chimney opening always at texture row 3 so every chimney top sits at the same height
  const houses = [
    { wall: '#c9453f', cx: 14, top: 26 }, { wall: '#2f9e6a', cx: 46, top: 32 }, { wall: '#e0a23a', cx: 30, top: 22 },
    { wall: '#3f7fd0', cx: 44, top: 28 }, { wall: '#a14fb0', cx: 17, top: 30 },
  ];
  houses.forEach((v, i) => canvasTex(scene, 'jh' + i, 60, 72, (c) => {
    c.fillStyle = '#8a4a34'; c.fillRect(v.cx - 5, 4, 10, v.top + 8);
    c.fillStyle = '#b0654a'; c.fillRect(v.cx - 6, 4, 12, 3);
    c.fillStyle = '#140a06'; c.fillRect(v.cx - 4, 2, 8, 3);
    c.fillStyle = '#f4f8ff'; c.fillRect(0, v.top - 6, 60, 9);
    c.fillStyle = '#cfdcf3'; c.fillRect(0, v.top + 3, 60, 2);
    c.fillStyle = v.wall; c.fillRect(2, v.top + 5, 56, 72 - v.top - 5);
    const cols = ['#ff4d4d', '#ffd84a', '#4dff88', '#4db8ff', '#ff7ad9'];
    for (let x = 4; x < 58; x += 6) { c.fillStyle = cols[(x / 6 + i) % cols.length | 0]; c.fillRect(x, v.top + 7, 3, 3); }
    for (const wx of [9, 40]) {
      c.fillStyle = '#fff2cf'; c.fillRect(wx - 1, v.top + 14, 13, 15);
      c.fillStyle = '#ffcf5a'; c.fillRect(wx, v.top + 15, 11, 13);
      c.fillStyle = '#fff2cf'; c.fillRect(wx + 5, v.top + 15, 1, 13); c.fillRect(wx, v.top + 21, 11, 1);
    }
    c.fillStyle = '#2a140c'; c.fillRect(26, 72 - 14, 9, 14);
    c.fillStyle = '#1f7a3a'; c.fillRect(28, 72 - 11, 5, 5); c.fillStyle = '#d8322e'; c.fillRect(30, 72 - 6, 1, 1);
  }));
}

// open grave + weathered tombstone for round 3
function graveArt(scene) {
  canvasTex(scene, 'tomb', 32, 40, (c) => {
    c.fillStyle = '#4a5068'; c.fillRect(2, 10, 28, 30); c.beginPath(); c.arc(16, 12, 14, Math.PI, 0); c.fill();
    c.fillStyle = '#8d93a8'; c.fillRect(4, 10, 24, 30); c.beginPath(); c.arc(16, 12, 12, Math.PI, 0); c.fill();
    c.fillStyle = '#b7bdd0'; c.fillRect(4, 10, 3, 30); c.beginPath(); c.arc(16, 12, 12, Math.PI, Math.PI * 1.45); c.lineTo(16, 12); c.fill();
    c.fillStyle = '#6a7088'; c.fillRect(21, 14, 1, 7); c.fillRect(22, 21, 2, 1); c.fillRect(12, 31, 5, 1);
    c.fillStyle = '#4f6e50'; c.fillRect(4, 36, 24, 4); c.fillRect(6, 34, 5, 2); c.fillRect(21, 35, 4, 1);
    c.fillStyle = '#f4f8ff'; c.fillRect(9, 0, 14, 2); c.fillRect(6, 2, 20, 2);
  });
  canvasTex(scene, 'hole', 80, 18, (c) => {
    c.fillStyle = '#4a3622'; c.beginPath(); c.ellipse(40, 9, 39, 8.5, 0, 0, 7); c.fill();
    c.fillStyle = '#6a5038'; c.beginPath(); c.ellipse(40, 8, 38, 7, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#05050a'; c.beginPath(); c.ellipse(40, 9, 33, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#f4f8ff'; [[6, 6], [20, 3], [60, 3], [72, 7], [66, 14]].forEach(([x, y]) => c.fillRect(x, y, 4, 2));
  });
}

const FUTURE_HOUSES = [
  { w: 80, brick: '#1c2238', trim: '#3a4566' }, { w: 70, brick: '#1a2a2c', trim: '#3a4a56' },
  { w: 90, brick: '#2a1c2a', trim: '#4a3a5a' }, { w: 60, brick: '#1c2030', trim: '#3a4566' }, { w: 60, brick: '#24202e', trim: '#3a4566' },
];
