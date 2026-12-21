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

const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));

// ---------- Scrooge: 12x18, side view facing right ----------
const S_HEAD = ['...KKKKKK...', '...KKKKKK...', '..KKKKKKKK..', '...HSSSSS...', '...HSSSDS...', '...HSSSSS...', '....SSSS....'];
const S_TORSO = ['...YYYYYY...', '..SCCCCCCS..', '..SCCCCCC...', '...CCCCCC...', '...CCCCCC...'];
const LEGS_A = ['...PP..PP...', '..PP....PP..', '.PP......PP.', '.PP......kkk', 'kkk.........', '............'];
const LEGS_B = ['....PPPP....', '....PP.PP...', '....PP.PP...', '....PP.PP...', '...kkk.kkk..', '............'];
const LEGS_J = ['..PPP..PPP..', '.PPP....PP..', '.kkk....kkk.', '............', '............', '............'];

function scrooge(scene) {
  const pal = { K: '#1b1620', H: '#d8d8d8', S: '#f0c59a', D: '#111111', Y: '#d4a72c', C: '#6b1a2b', P: '#2a2a3a', k: '#1b1620' };
  [LEGS_A, LEGS_B, mirror(LEGS_A), LEGS_B].forEach((legs, i) => pixels(scene, `sc${i}`, [...S_HEAD, ...S_TORSO, ...legs], pal));
  pixels(scene, 'sc_j', [...S_HEAD, ...S_TORSO, ...LEGS_J], pal);
  // stumble pose: leaning, hat askew
  pixels(scene, 'sc_h', [...S_HEAD, ...S_TORSO, ...LEGS_B], { ...pal, C: '#c24a5a', S: '#ffd9bd' });
}

// ---------- Ghost of Christmas Past: flame-crowned, pale robe ----------
const G_TOP = [
  '.....YYY......', '....YWWWY.....', '...YWWWWWY....', '....YWWWY.....', '.....YYY......',
  '....LLLLL.....', '....LLLDL.....', '....LLLLL.....',
  '...WWWWWWW....', '..WWWWWWWWLL..', '..WWWWWWWWWL..', '.WWWWWWWWWW...', '.WWWWWWWWWW...', '.WWWWWWWWWW...', '..WWWWWWWW....', '..WWWWWWWW....',
];
function ghostPast(scene) {
  const pal = { Y: '#ffe9a0', W: '#e8f1ff', L: '#cfe3ff', D: '#2a3a66' };
  pixels(scene, 'gp0', [...G_TOP, '.WW.WW.WW.WW..', '.W..W..W..W...'], pal);
  pixels(scene, 'gp1', [...G_TOP, '..WW.WW.WW.WW.', '...W..W..W..W.'], pal);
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

function sky(scene, key = 'sky', bands = ['#070a22', '#0a0e2c', '#0e1334', '#131a3e', '#1a2148', '#232a52', '#2e3158', '#3a385e'], moon = true) {
  canvasTex(scene, key, 360, 640, (c) => {
    const bh = Math.ceil(GROUND_Y / bands.length);
    bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * bh, 360, bh); });
    c.fillStyle = bands[bands.length - 1]; c.fillRect(0, GROUND_Y, 360, 640 - GROUND_Y);
    const r = rng(7);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = r() > 0.8 ? '#fff3b0' : (moon ? '#c8d0ff' : '#ffe0f0');
      c.fillRect(Math.floor(r() * 360), Math.floor(r() * 300), 1, 1);
    }
    if (moon) {
      c.fillStyle = '#f6f0d0'; c.beginPath(); c.arc(285, 70, 20, 0, 7); c.fill();
      c.fillStyle = bands[1]; c.beginPath(); c.arc(294, 64, 18, 0, 7); c.fill();
    }
  });
}

function farTown(scene, key = 'far', body = '#151a42', roof = '#10153a', lit = '#d99a3c') {
  canvasTex(scene, key, 360, 200, (c) => {
    const r = rng(11);
    let x = 0;
    const widths = [50, 40, 60, 45, 55, 50, 60];
    widths.forEach((w, i) => {
      const h = 70 + Math.floor(r() * 80);
      c.fillStyle = body; c.fillRect(x, 200 - h, w, h);
      // pointed roof
      c.fillStyle = roof;
      for (let k = 0; k < 10; k++) c.fillRect(x + k * 2 + (i % 2) * 2, 200 - h - k, w - (k * 4) - (i % 2) * 4 > 4 ? w - k * 4 : 4, 1);
      for (let wy = 200 - h + 14; wy < 190; wy += 16) {
        for (let wx = x + 7; wx < x + w - 8; wx += 14) {
          c.fillStyle = r() > 0.55 ? lit : roof; c.fillRect(wx, wy, 5, 7);
        }
      }
      x += w;
    });
    c.fillStyle = body; c.fillRect(x, 150, 360 - x, 50);
  });
}

const PAST_HOUSES = [
  { w: 80, brick: '#5b1a2e', trim: '#d4a72c' }, { w: 70, brick: '#2d4a3c', trim: '#f3e6c4' },
  { w: 90, brick: '#6b2a1c', trim: '#d4a72c' }, { w: 60, brick: '#3a2a52', trim: '#f3e6c4' }, { w: 60, brick: '#5b1a2e', trim: '#d4a72c' },
];
const PRESENT_HOUSES = [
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

function groundTile(scene, key = 'ground', base = '#4a4e72', a = '#5a5f86', b2 = '#3e4266') {
  canvasTex(scene, key, 360, 640 - GROUND_Y + 220, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#eef3ff'; c.fillRect(0, 0, w, 10);
    c.fillStyle = '#c6d4f0'; c.fillRect(0, 10, w, 4);
    c.fillStyle = base; c.fillRect(0, 14, w, h - 14);
    for (let y = 18; y < h; y += 12) {
      for (let x = ((y / 12) % 2) * 9; x < w; x += 18) {
        c.fillStyle = r() > 0.5 ? a : b2;
        c.fillRect(x + 1, y, 16, 10);
        c.fillStyle = '#e8eefc'; if (r() > 0.7) c.fillRect(x + 3, y, 8, 2);
      }
    }
    // snow lumps on the edge
    c.fillStyle = '#ffffff';
    for (let x = 0; x < w; x += 24) c.fillRect(x + Math.floor(r() * 10), 7, 10 + Math.floor(r() * 8), 4);
  });
}

export function buildTextures(scene) {
  scrooge(scene);
  ghostPast(scene);
  props(scene);
  glow(scene);
  sky(scene);
  farTown(scene);
  nearStreet(scene);
  groundTile(scene);
  // ---- Christmas Present: warm, colourful, festive ----
  sky(scene, 'sky_p', ['#4a43b0', '#6a4cb8', '#8a55b8', '#aa5fb0', '#c96aa6', '#e57c98', '#f79a88', '#ffc27a'], false);
  farTown(scene, 'far_p', '#7a4a9a', '#64397f', '#ffe08a');
  nearStreet(scene, 'near_p', PRESENT_HOUSES, true);
  groundTile(scene, 'ground_p', '#8a6a9a', '#9d7fae', '#76588a');
  ghostPresent(scene);
  // ---- Christmas Yet to Come: dark, cold, foggy ----
  sky(scene, 'sky_f', ['#03040c', '#04060f', '#050813', '#070a18', '#0a0d1e', '#0c1124', '#0f152a', '#121a30'], false);
  farTown(scene, 'far_f', '#0b0f20', '#080b18', '#2a3a5a');
  nearStreet(scene, 'near_f', FUTURE_HOUSES, false, '#5f7fb0', 0.2);
  groundTile(scene, 'ground_f', '#22263c', '#2b3050', '#1b1f33');
  ghostFuture(scene);
  graveArt(scene);
  canvasTex(scene, 'fog', 160, 56, (c) => {
    c.save(); c.translate(80, 28); c.scale(1, 0.35);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 80);
    g.addColorStop(0, 'rgba(190,205,235,0.55)'); g.addColorStop(1, 'rgba(190,205,235,0)');
    c.fillStyle = g; c.fillRect(-80, -80, 160, 160); c.restore();
  });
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

// ---------- Ghost of Christmas Yet to Come: tall, hooded, one pale pointing hand ----------
function ghostFuture(scene) {
  const row = (off, str, w = 18) => '.'.repeat(off) + str + '.'.repeat(w - off - str.length);
  const top = [
    row(6, 'HHHHHH'), row(5, 'HKKKKKKH'), row(4, 'HKKFFFFKKH'), row(4, 'HKFeFFeFKH'), row(4, 'HKFFFFFFKH'), row(4, 'HKKFFFFKKH'),
    row(4, 'KKKKKKKKKK'), row(3, 'KKKKKKKKKKKK'), row(0, 'PPPPPPKKKKKKKKKKKK'), row(0, 'kkkkKKKKKKKKKKKKKK'),
    row(2, 'KKKKKKKKKKKKKKKK'), row(2, 'KKKkKKKKKKKKkKKK'),
    ...Array(4).fill(row(1, 'KKKKKKKKKKKKKKKKK')), ...Array(6).fill(row(0, 'KKKKKKKKKKKKKKKKKK')),
  ];
  const pal = { H: '#4a4a62', K: '#0b0b14', k: '#1a1a26', F: '#000000', e: '#8a9aff', P: '#cfd6e6' };
  pixels(scene, 'gf0', [...top, 'KKK.KKK.KKK.KKK.KK'], pal);
  pixels(scene, 'gf1', [...top, 'KK.KKK.KKK.KKK.KKK'], pal);
}

// ---------- Ghost of Christmas Present: jolly, green robe, holly crown ----------
function ghostPresent(scene) {
  const center = (r, w = 18) => r.padStart(Math.floor((w + r.length) / 2), '.').padEnd(w, '.');
  const rows = [
    '..H.HRHH.H..', '.HHHRHHRHHH.', '..BBBBBBBB..', '.BBSSSSSSBB.', '.BBSDSSDSBB.', '.BBSSSSSSBB.', '.BBBSSSSBBB.', '..BBBBBBBB..', '...BBBBBB...',
  ].map((r) => center(r));
  rows.push(...[
    '..WWWWWWWWWWWWWW..', '..GGGGGGGGGGGGGG..', '.GGGGGGGGGGGGGGGG.', '.GGGGGGGGGGGGGGGG.', '.GGGgGGGGGGGGgGGG.',
    '.GGGGGGYYYYGGGGGG.', '.GGGGGGGGGGGGGGGG.', 'GGGGGGGGGGGGGGGGGG', 'GGGGGGGGGGGGGGGGGG', 'GGgGGGGGGGGGGGgGGG', 'WWWWWWWWWWWWWWWWWW',
  ]);
  const pal = { H: '#1f8a3a', R: '#d8322e', B: '#8a4a1a', S: '#f0c59a', D: '#222222', W: '#f4f8ff', G: '#2f8f4f', g: '#1f6a3a', Y: '#f0cf6a' };
  pixels(scene, 'gpres', rows, pal);
}
