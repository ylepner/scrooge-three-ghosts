// Pictures for the story scenes: Scrooge's office on Christmas Eve, his bedroom on Christmas morning, the Cratchits' dinner.
import { GROUND_Y } from './config.js';
import { tex, box, limb, rng, finish, nightScrooge, RUN_FRAMES, GHOST_FRAMES } from './art-hd.js';

export const BEDROOM = { x: 205, y: 250, w: 130, h: 175 };        // the window hole in the bedroom wall
export const OFFICE = { x: 222, y: 262, w: 116, h: 142 };         // ...in the office wall
export const DINING = { x: 66, y: 200, w: 188, h: 140 };          // ...and in the dining room wall
export const CANDLES = [[0, 40], [-13, 62], [14, 66], [-2, 82], [-23, 98], [21, 102], [6, 116], [-12, 122], [-32, 138], [31, 142], [-8, 156], [15, 160]];

const disc = (c, cx, cy, r, col) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.5) box(c, cx + x, cy + y, 1, 1, col); };

// Wall with a see-through window, floor boards, skirting. The view is drawn behind it.
function room(scene, key, win, o) {
  tex(scene, key, 360, 640, (c) => {
    const r = rng(17);
    box(c, 0, 0, 360, GROUND_Y - 6, o.wall);
    for (let x = 0; x < 360; x += 24) { box(c, x, 0, 11, GROUND_Y - 6, o.stripe); for (let y = 14 + (x % 48 ? 14 : 0); y < GROUND_Y - 80; y += 28) { box(c, x + 16, y, 3, 3, o.motif); box(c, x + 17, y - 1, 1, 5, o.motif); } }
    box(c, 0, GROUND_Y - 62, 360, 56, o.panel); box(c, 0, GROUND_Y - 65, 360, 4, o.trim); box(c, 0, GROUND_Y - 14, 360, 9, o.trim);
    for (let x = 8; x < 360; x += 45) { box(c, x, GROUND_Y - 55, 35, 36, o.panelD); box(c, x + 2, GROUND_Y - 53, 31, 32, o.panel); }
    // boards get wider towards the viewer
    let y = GROUND_Y - 5, bh = 12;
    while (y < 640) {
      box(c, 0, y, 360, bh, o.floor[Math.floor(r() * 3)]); box(c, 0, y, 360, 1, o.floorL); box(c, 0, y + bh - 1, 360, 1, o.floorD);
      for (let i = 0; i < 3; i++) box(c, r() * 360, y, 1, bh, o.floorD);
      y += bh; bh += 5;
    }
    box(c, win.x - 8, win.y - 8, win.w + 16, win.h + 16, o.frameD); box(c, win.x - 6, win.y - 6, win.w + 12, win.h + 12, o.frame);
    c.clearRect(win.x, win.y, win.w, win.h);
    for (let i = 1; i < o.panes; i++) box(c, win.x + (win.w * i) / o.panes - 2, win.y, 4, win.h, o.frame);
    box(c, win.x, win.y + win.h * 0.36, win.w, 4, o.frame);
    box(c, win.x - 12, win.y + win.h + 4, win.w + 24, 7, o.frame); box(c, win.x - 12, win.y + win.h + 10, win.w + 24, 2, o.frameD);
    for (let x = 0; x < win.w; x++) { const t = Math.round(3 + Math.sin(x / 9) * 1.5); box(c, win.x + x, win.y + win.h - t, 1, t, '#ffffff'); }
    o.extra?.(c);
  });
}

function bedroom(scene) {
  room(scene, 'room_bed', BEDROOM, {
    wall: '#3d5a63', stripe: '#456670', motif: '#5d808a', panel: '#5b3b2c', panelD: '#432a1f', trim: '#7a523c',
    floor: ['#7a5238', '#744d34', '#815840'], floorL: '#94694c', floorD: '#523423', frame: '#e9dcc0', frameD: '#5b3b2c', panes: 2,
    extra: (c) => {
      // a clock and an old portrait
      box(c, 118, 222, 46, 58, '#6a4420'); box(c, 121, 225, 40, 52, '#d4a72c'); box(c, 124, 228, 34, 46, '#2b2a35');
      disc(c, 141, 245, 8, '#d9b08c'); box(c, 131, 254, 20, 20, '#454a63'); box(c, 133, 237, 16, 4, '#c9c9d6'); box(c, 137, 245, 2, 2, '#1a1220'); box(c, 143, 245, 2, 2, '#1a1220'); box(c, 138, 250, 6, 1, '#7a2a30');
    },
  });
  // four-poster bed: back part, then the quilt that covers the sleeper
  tex(scene, 'bed_back', 170, 200, (c) => {
    box(c, 6, 22, 6, 178, '#4a2c1a'); box(c, 8, 22, 2, 178, '#7a4e30'); box(c, 152, 60, 6, 140, '#4a2c1a'); box(c, 154, 60, 2, 140, '#7a4e30');
    box(c, 0, 10, 60, 14, '#7a2436'); for (let x = 0; x < 60; x += 6) disc(c, x + 3, 25, 3, x % 12 ? '#8f3046' : '#6a1c2e'); box(c, 0, 8, 60, 3, '#d4a72c');
    for (let x = 12; x < 34; x++) box(c, x, 26, 1, 120 - (x - 12) * 1.2, x % 6 < 3 ? '#7a2436' : '#651b2c');
    box(c, 10, 104, 8, 80, '#5e3a24'); box(c, 12, 150, 142, 34, '#4a2c1a'); box(c, 14, 140, 138, 14, '#efe6d2');
    for (let y = 0; y < 22; y++) box(c, 18 + Math.max(0, 3 - y), 122 + y, 44 - Math.max(0, 3 - y) * 2, 1, y > 17 ? '#cfc6b6' : '#fffaf0');
  });
  tex(scene, 'bed_quilt', 170, 70, (c) => {
    const cols = ['#a8324a', '#2f6a5a', '#d4a72c', '#4a5a94'];
    for (let x = 40; x < 154; x++) {
      const top = 14 - Math.sin(((x - 40) / 114) * Math.PI) * 9;
      for (let y = Math.round(top); y < 52; y++) box(c, x, y, 1, 1, (x % 14 === 0 || y % 14 === 0) ? '#f1e2b8' : cols[(Math.floor(x / 14) + Math.floor(y / 14) * 3) % 4]);
    }
    box(c, 40, 13, 9, 8, '#fffaf0'); box(c, 36, 52, 120, 4, '#7a1f33');
    box(c, 12, 56, 142, 5, '#5e3a24'); box(c, 12, 61, 5, 9, '#4a2c1a'); box(c, 150, 61, 5, 9, '#4a2c1a');
  });
  tex(scene, 'curtain', 40, 200, (c) => {
    for (let x = 0; x < 40; x++) box(c, x, 0, 1, 196 + Math.round(Math.sin(x / 2.5) * 2), Math.sin(x / 2.5) > 0.3 ? '#9a3348' : Math.sin(x / 2.5) < -0.5 ? '#5f1a2b' : '#7d2539');
    box(c, 0, 0, 40, 5, '#d4a72c');
  });
  // light falling from the window across the room
  tex(scene, 'sunbeam', 360, 400, (c) => {
    const g = c.createLinearGradient(320, 0, 40, 330);
    g.addColorStop(0, 'rgba(255,240,190,0.75)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(205, 0); c.lineTo(335, 0); c.lineTo(230, 390); c.lineTo(0, 390); c.closePath(); c.fill();
    c.clearRect(BEDROOM.x, 0, BEDROOM.w, BEDROOM.h);                 // the view itself stays clear
  });
  // Scrooge in his nightshirt and nightcap
  for (let i = 0; i < RUN_FRAMES; i++) nightScrooge(scene, 'ns' + i, i);
  nightScrooge(scene, 'ns_i', 'stand'); nightScrooge(scene, 'ns_z', 'sleep'); nightScrooge(scene, 'ns_j', 'joy');
  // the boy in the street, looking up to the left
  [0, 1].forEach((f) => tex(scene, 'boy' + f, 26, 34, (c, w, h) => {
    limb(c, 11, 24, 10, 30, 3, '#3a3f58'); limb(c, 15, 24, 16, 30, 3, '#3a3f58'); box(c, 7, 30, 5, 2, '#221a26'); box(c, 14, 30, 5, 2, '#221a26');
    box(c, 8, 15, 11, 11, '#3f6fb0'); box(c, 16, 15, 3, 11, '#2f5488'); box(c, 13, 17, 1, 8, '#d4a72c');
    if (f) limb(c, 9, 17, 4, 11, 3, '#5284c6'); else limb(c, 9, 17, 6, 23, 3, '#5284c6');
    box(c, f ? 3 : 5, f ? 8 : 23, 3, 3, '#f2c8a0');
    disc(c, 13, 9, 5, '#f7d2ac'); box(c, 9, 8, 2, 3, '#1a1220'); box(c, 13, 8, 2, 3, '#1a1220'); box(c, 10, 12, 3, f ? 2 : 1, '#7a2a30'); box(c, 15, 10, 2, 1, '#ee9a84');
    box(c, 8, 14, 11, 2, '#d8322e'); box(c, 7, 3, 13, 3, '#6a5038'); box(c, 5, 5, 6, 2, '#523c28'); box(c, 16, 6, 3, 4, '#8a5a2c');
    finish(c, w, h);
  }));
}

// ---------- the Cratchits: 30x46, facing the viewer ----------
function person(scene, key, o) {
  tex(scene, key, 30, 46, (c, w, h) => {
    const y = o.y || 0;
    if (o.long) { box(c, 7, 8 + y, 16, 14, o.hair); }
    box(c, 11, 34 + y, 3, 9, '#3a3444'); box(c, 16, 34 + y, 3, 9, '#3a3444'); box(c, 9, 42 + y, 5, 2, '#221a26'); box(c, 16, 42 + y, 5, 2, '#221a26');
    box(c, 7, 21 + y, 16, 15, o.coat); box(c, 20, 21 + y, 3, 15, o.coatD); box(c, 11, 21 + y, 8, 4, o.shirt || '#fff6dc');
    limb(c, 7, 24 + y, 5, 32 + y, 4, o.coat); limb(c, 22, 24 + y, 24, o.wave ? 17 + y : 32 + y, 4, o.coatD); box(c, 23, (o.wave ? 13 : 32) + y, 3, 3, '#f2c8a0');
    if (o.dress) box(c, 5, 34 + y, 20, 8, o.coat);
    disc(c, 15, 13 + y, 7, '#f7d2ac'); box(c, 11, 12 + y, 2, 3, '#1a1220'); box(c, 17, 12 + y, 2, 3, '#1a1220');
    box(c, 9, 15 + y, 2, 2, '#ee9a84'); box(c, 19, 15 + y, 2, 2, '#ee9a84'); box(c, 12, 17 + y, 6, 1, '#8a2a30'); box(c, 13, 18 + y, 4, 1, '#8a2a30');
    box(c, 9, 5 + y, 13, 4, o.hair); box(c, 8, 7 + y, 2, 6, o.hair); box(c, 21, 7 + y, 2, 6, o.hair);
    if (o.bonnet) { box(c, 7, 3 + y, 16, 5, '#fff6ec'); box(c, 6, 6 + y, 3, 8, '#fff6ec'); box(c, 22, 6 + y, 3, 8, '#fff6ec'); box(c, 7, 7 + y, 16, 1, '#e88aa0'); }
    if (o.scarf) { box(c, 9, 20 + y, 12, 3, o.scarf); box(c, 18, 22 + y, 3, 8, o.scarf); }
    if (o.crutch) { box(c, 2, 24 + y, 1, 20, '#a06a38'); box(c, 0, 23 + y, 5, 2, '#a06a38'); }
    finish(c, w, h, { rim: [255, 214, 140] });
  });
}

function dining(scene) {
  room(scene, 'room_dine', DINING, {
    wall: '#8a4038', stripe: '#944840', motif: '#b8685a', panel: '#5d3626', panelD: '#472719', trim: '#7d4e35',
    floor: ['#875a3a', '#805436', '#8f6142'], floorL: '#a47350', floorD: '#5c3a24', frame: '#f1e2b8', frameD: '#5d3626', panes: 3,
    extra: (c) => {
      // paper garland with holly over the window
      const cols = ['#d8322e', '#ffd84a', '#2f9e4a', '#4db8ff'];
      for (let x = 0; x < 360; x += 2) { const y = 158 + Math.sin(((x % 120) / 120) * Math.PI) * 20; box(c, x, y, 2, 5, '#1f7a3a'); box(c, x, y + 1, 2, 1, '#2f9e4a'); if (x % 16 === 0) box(c, x, y + 5, 4, 4, cols[(x / 16) % 4]); }
      [0, 120, 240].forEach((x) => { disc(c, x || 2, 158, 5, '#d8322e'); disc(c, x || 2, 158, 2, '#ff8a80'); });
    },
  });
  tex(scene, 'dine_tree', 96, 220, (c) => {
    const r = rng(9);
    box(c, 42, 190, 12, 22, '#6a4020'); box(c, 32, 204, 32, 14, '#a8324a'); box(c, 32, 204, 32, 3, '#d4a72c');
    for (let y = 22; y < 194; y++) {
      const k = (y - 22) / 172, half = 5 + k * 36 + ((y - 22) % 34) * 0.32 - 4;
      for (let x = Math.ceil(48 - half); x <= 48 + half; x++) { const v = r(); box(c, x, y, 1, 1, v > 0.8 ? '#3aa05a' : v > 0.35 ? '#1f7a3a' : '#17602d'); }
      if ((y - 22) % 34 > 30) box(c, 48 - half, y, half * 2, 1, '#114a22');
    }
    const cols = ['#ff4d4d', '#ffd84a', '#4db8ff', '#ff7ad9'];
    [[40, 70], [58, 90], [34, 112], [62, 126], [46, 138], [28, 150], [72, 160], [40, 174], [58, 178]].forEach(([x, y], i) => { disc(c, x, y, 3, cols[i % 4]); box(c, x - 1, y - 2, 1, 1, '#ffffff'); });
    CANDLES.forEach(([dx, y]) => { box(c, 47 + dx, y - 7, 3, 8, '#fff6dc'); box(c, 49 + dx, y - 7, 1, 8, '#dccfae'); box(c, 45 + dx, y + 1, 7, 2, '#d4a72c'); });
  });
  tex(scene, 'flame', 7, 10, (c) => {
    [[3, 0, 1, '#ffb03a'], [2, 1, 3, '#ffb03a'], [2, 3, 3, '#ffd84a'], [1, 4, 5, '#ffd84a'], [1, 6, 5, '#fff3a0'], [2, 8, 3, '#fff3a0']].forEach(([x, y, w, col]) => box(c, x, y, w, 2, col));
    box(c, 3, 5, 1, 4, '#ffffff');
  });
  tex(scene, 'table', 264, 84, (c) => {
    for (let x = 0; x < 264; x++) {
      const drop = 64 + Math.round(Math.sin(x / 9) * 3);
      box(c, x, 10, 1, drop, Math.sin(x / 9) > 0.4 ? '#fffaf0' : Math.sin(x / 9) < -0.5 ? '#d8ccba' : '#efe6d6');
      box(c, x, 10 + drop - 7, 1, 3, '#c23a4a');
    }
    box(c, 0, 0, 264, 13, '#fffdf6'); box(c, 0, 12, 264, 2, '#cfc2ae'); box(c, 0, 5, 264, 4, '#c23a4a'); box(c, 0, 6, 264, 1, '#e8727e');
    [28, 78, 188, 236].forEach((x) => { box(c, x - 11, 4, 22, 4, '#dfe6f4'); box(c, x - 8, 3, 16, 3, '#ffffff'); });
  });
  person(scene, 'p_bob', { hair: '#6a4426', coat: '#4a6a8a', coatD: '#38526c', scarf: '#f1e2b8' });
  person(scene, 'p_mrs', { hair: '#7a4a28', coat: '#a85a8a', coatD: '#86446c', bonnet: true, dress: true });
  person(scene, 'p_martha', { hair: '#b8763a', coat: '#3f8a6a', coatD: '#2f6a50', long: true, dress: true, y: 2 });
  person(scene, 'p_peter', { hair: '#8a5a30', coat: '#b0803a', coatD: '#8c642c', y: 3 });
  [0, 1].forEach((f) => person(scene, 'p_tim' + f, { hair: '#a86a34', coat: '#c2453f', coatD: '#9a332f', scarf: '#ffd84a', crutch: true, wave: !!f }));
}

// ---------- Marley's ghost, 64x74, looking left: bandaged jaw, long coat, chains with locks and cash-boxes ----------
function marleyFrame(c, f) {
  const p = (f / GHOST_FRAMES) * Math.PI * 2;
  const put = (x, y, w, h, col, a = 1) => { c.globalAlpha = a; box(c, x, y, w, h, col); c.globalAlpha = 1; };
  for (let y = 24; y < 73; y++) {                                    // coat melting into mist
    const t = (y - 24) / 49, half = 10 + Math.min(1, t * 4) * 3 + t * 7, mid = 33 + Math.sin(p + t * 5) * 2.4 * t * t;
    for (let x = Math.ceil(mid - half); x <= mid + half; x++) {
      if (t > 0.74 && Math.sin(x * 0.9 + p) * 0.14 + 0.88 < t) continue;
      const u = (x - mid) / half;
      put(x, y, 1, 1, Math.abs(u) > 0.84 ? '#5f9aa0' : Math.sin(u * 8 + t * 3) > 0.5 ? '#8cc4c4' : '#74b0b4', 1 - t * 0.45);
    }
  }
  box(c, 29, 26, 9, 14, '#c4e6e0'); [28, 32, 36].forEach((y) => box(c, 33, y, 1, 1, '#4a7c84'));
  limb(c, 24, 28, 13, 33, 5, '#8cc4c4'); limb(c, 13, 33, 6, 29 + Math.sin(p), 4, '#8cc4c4'); box(c, 3, 27 + Math.sin(p), 4, 3, '#d8f4ec'); box(c, 0, 27 + Math.sin(p), 4, 1, '#d8f4ec');
  limb(c, 43, 28, 47, 42, 5, '#5f9aa0'); box(c, 46, 43, 4, 4, '#b8dcd4');
  // chains across the body and hanging down
  const link = (x, y, i) => { box(c, x - 1, y - 1, 3, 3, i % 2 ? '#3c5a66' : '#a8c4cc'); if (i % 2 === 0) box(c, x, y, 1, 1, '#3c5a66'); };
  for (let i = 0; i < 16; i++) link(20 + i * 1.8, 31 + Math.sin((i / 15) * Math.PI) * 9 + i * 0.5, i);
  for (let i = 0; i < 17; i++) link(47 - i * 1.8, 40 + Math.sin((i / 16) * Math.PI) * 10, i);
  for (let i = 0; i < 11; i++) { link(18 + Math.sin(p + i * 0.4) * 1.5, 43 + i * 2, i); link(50 + Math.sin(p + 1 + i * 0.4) * 1.5, 45 + i * 2, i); }
  box(c, 13, 63, 11, 8, '#3c5a66'); box(c, 14, 64, 9, 2, '#7a9aa4'); box(c, 18, 67, 2, 2, '#e6c860');
  box(c, 46, 65, 8, 7, '#a8944a'); box(c, 48, 62, 4, 3, '#7a9aa4'); box(c, 49, 68, 2, 2, '#2a3a44');
  // head
  for (let y = -8; y <= 8; y++) for (let x = -7; x <= 7; x++) if ((x * x) / 52 + (y * y) / 70 <= 1) box(c, 32 + x, 15 + y, 1, 1, x > 3 ? '#9cccc8' : '#c8ece4');
  for (let i = 0; i < 9; i++) box(c, 26 + i * 1.6, 3 - (i % 3) + Math.sin(p + i) * 0.7, 2, 5, i % 2 ? '#e4f6f2' : '#a8ccd0');
  for (let i = 0; i < 8; i++) box(c, 40 + i, 14 + i * 0.8 + Math.sin(p + i * 0.6), 2, 2, '#a8ccd0');
  box(c, 35, 5, 3, 19, '#f2fbf8'); box(c, 27, 22, 10, 2, '#f2fbf8'); box(c, 34, 3, 5, 2, '#f2fbf8'); box(c, 33, 1, 2, 2, '#f2fbf8'); box(c, 38, 1, 2, 2, '#f2fbf8');
  box(c, 26, 12, 3, 4, '#1c3a44'); box(c, 31, 12, 3, 4, '#1c3a44'); box(c, 26, 13, 1, 1, '#e8fffa'); box(c, 31, 13, 1, 1, '#e8fffa');
  box(c, 25, 10, 4, 1, '#5f8c94'); box(c, 31, 10, 4, 1, '#5f8c94'); box(c, 24, 15, 2, 3, '#b0d8d2'); box(c, 27, 19, 5, f % 2 ? 3 : 2, '#1c3a44');
}

function office(scene) {
  room(scene, 'room_office', OFFICE, {
    wall: '#4a4238', stripe: '#50483d', motif: '#5a5145', panel: '#3c2a20', panelD: '#2c1e17', trim: '#533a2b',
    floor: ['#4e3a2c', '#493628', '#543f30'], floorL: '#66503d', floorD: '#33251b', frame: '#8a7458', frameD: '#33251b', panes: 3,
    extra: (c) => {
      // a shelf of ledgers and a wall clock
      const r = rng(3), cols = ['#6b2a2a', '#2f4a3c', '#5a4a28', '#34406a', '#7a5a3a'];
      box(c, 16, 344, 92, 5, '#6a4a34'); box(c, 16, 349, 92, 2, '#2c1e17');
      for (let x = 19; x < 100;) { const w = 5 + Math.floor(r() * 5), hh = 22 + Math.floor(r() * 10); box(c, x, 344 - hh, w, hh, cols[Math.floor(r() * 5)]); box(c, x + 1, 344 - hh + 5, w - 2, 2, '#c9a650'); x += w + 1; }
      box(c, 150, 262, 28, 66, '#5a3a24'); box(c, 152, 264, 24, 62, '#6e4a30'); disc(c, 164, 280, 9, '#f1e2b8'); box(c, 164, 273, 1, 8, '#2b1a12'); box(c, 164, 280, 5, 1, '#2b1a12');
      box(c, 157, 296, 14, 26, '#2c1e17'); box(c, 164, 296, 1, 16, '#d4a72c'); disc(c, 164, 314, 3, '#e6b93c');
      // name board
      box(c, 74, 206, 212, 34, '#2c1e17'); box(c, 77, 209, 206, 28, '#5c1626'); box(c, 77, 209, 206, 2, '#d4a72c'); box(c, 77, 235, 206, 2, '#d4a72c');
    },
  });
  // Scrooge's desk: ledger, stacks of coins
  tex(scene, 'desk', 134, 74, (c) => {
    box(c, 0, 20, 134, 7, '#7a5236'); box(c, 0, 20, 134, 2, '#9a6c4a'); box(c, 5, 27, 124, 47, '#5a3a26');
    [[9, 31], [92, 31]].forEach(([x, y]) => [0, 14, 28].forEach((d) => { box(c, x, y + d, 33, 11, '#6e4a32'); box(c, x + 14, y + d + 4, 5, 3, '#d4a72c'); }));
    box(c, 45, 31, 44, 43, '#3a2418');
    box(c, 44, 15, 40, 5, '#f1e2b8'); box(c, 63, 14, 2, 6, '#8a6a4a'); box(c, 44, 19, 40, 2, '#5c1626'); [48, 67].forEach((x) => box(c, x, 16, 13, 1, '#8a7a6a'));
    [[8, 5], [18, 8], [28, 3], [92, 7], [102, 4]].forEach(([x, n]) => { for (let i = 0; i < n; i++) { box(c, x, 18 - i * 2, 9, 2, i % 2 ? '#e6b93c' : '#c9962a'); box(c, x + 1, 18 - i * 2, 3, 1, '#ffe27a'); } });
  });
  // the clerk's high desk
  tex(scene, 'desk_bob', 60, 78, (c) => {
    box(c, 2, 14, 56, 5, '#6e4a32'); box(c, 2, 14, 56, 1, '#8f6446'); box(c, 6, 19, 48, 16, '#523524'); box(c, 7, 35, 5, 43, '#42291b'); box(c, 48, 35, 5, 43, '#42291b'); box(c, 7, 62, 46, 4, '#42291b');
    box(c, 14, 10, 26, 4, '#f1e2b8'); box(c, 44, 8, 5, 6, '#1f2436'); box(c, 47, 0, 1, 9, '#f4f8ff'); box(c, 48, 0, 2, 5, '#dfe6f4');
  });
  tex(scene, 'candlestick', 16, 26, (c) => { box(c, 6, 4, 5, 15, '#fff6dc'); box(c, 9, 4, 2, 15, '#dccfae'); box(c, 8, 2, 1, 2, '#2b1a12'); box(c, 2, 19, 13, 3, '#c9962a'); box(c, 4, 22, 9, 3, '#8a6a1a'); });
  for (let i = 0; i < GHOST_FRAMES; i++) tex(scene, 'hm' + i, 64, 74, (c, w, h) => { marleyFrame(c, i); finish(c, w, h, { rim: [210, 255, 245], line: [24, 52, 62] }); });
}

// ---------- Evie, whose voice reads the words: long wavy fair hair with a parting, a warm brown jumper.
// She is only seen from the chest up. Frames: 0 looking, 1 winking ----------
function evie(scene) {
  const H = '#ecc878', HL = '#fbe6ac', HD = '#c8974c', ROOT = '#a87a42', J = '#543629', JL = '#6b4838', JD = '#3b241b', SKIN = '#fbdcc4', LIP = '#d0566a';
  [0, 1].forEach((f) => tex(scene, 'evie' + f, 38, 52, (c, w, h) => {
    const r = rng(5), wave = (y, p) => Math.round(Math.sin(y / 2.6 + p) * 1.1);
    for (let y = 9; y < 42; y++) { const half = 9 + Math.min(3, (y - 9) * 0.22); box(c, 18 - half + wave(y, 0), y, half * 2 + 1, 1, HD); }      // hair behind
    for (let y = 24; y < 52; y++) { const half = Math.min(11, 5 + (y - 24) * 1.6); for (let x = Math.ceil(18 - half); x <= 18 + half; x++) { const v = r(); box(c, x, y, 1, 1, v > 0.82 ? JL : v < 0.2 || x > 26 ? JD : J); } }   // fluffy jumper
    box(c, 14, 22, 9, 4, J); box(c, 14, 22, 9, 1, JL); box(c, 15, 25, 7, 1, JD);                                                       // high collar
    disc(c, 18, 14, 8, SKIN); box(c, 13, 20, 11, 2, SKIN);
    [12, 20].forEach((x) => {
      if (f && x === 20) { box(c, 20, 15, 1, 1, '#5a3a2a'); box(c, 21, 14, 3, 1, '#5a3a2a'); box(c, 24, 15, 2, 1, '#5a3a2a'); return; }
      box(c, x, 13, 5, 4, '#ffffff'); box(c, x + 1, 12, 3, 5, '#5a9fd0'); box(c, x + 1, 14, 3, 2, '#1c3048'); box(c, x + 1, 13, 1, 2, '#ffffff'); box(c, x + 1, 11, 3, 1, '#5a3a2a');
      box(c, x === 12 ? 11 : 25, 12, 1, 1, '#5a3a2a');
    });
    box(c, 12, 9, 4, 1, '#b08048'); box(c, 21, 9, 4, 1, '#b08048');                                                                    // brows
    box(c, 11, 17, 3, 2, '#f9b8a6'); box(c, 23, 17, 3, 2, '#f9b8a6'); box(c, 18, 16, 1, 1, '#eab59a');
    box(c, 16, 18, 5, 1, LIP); box(c, 17, 19, 3, 1, '#ffffff'); box(c, 17, 20, 3, 1, LIP); box(c, 15, 17, 1, 1, LIP); box(c, 21, 17, 1, 1, LIP);   // an open smile
    // hair in front: parted on top, falling in waves over the shoulders
    for (let y = 4; y < 12; y++) {
      const out = Math.min(10, 4 + (y - 4) * 1.6), open = y < 7 ? 0 : (y - 6) * 1.9;
      for (let x = Math.ceil(18 - out); x <= 18 + out; x++) if (Math.abs(x - 17) >= open) box(c, x, y, 1, 1, Math.abs(x - 17) < open + 1 && y < 10 ? ROOT : y < 6 ? (x === 17 ? ROOT : H) : (x + y) % 5 === 0 ? HL : H);
    }
    for (let y = 11; y < 42; y++) {
      const t = Math.min(4, 2 + (y - 11) * 0.16), a = wave(y, 0), b = wave(y, 1.4), end = y > 38 ? y - 38 : 0;
      box(c, 8 + a - (y > 20 ? 1 : 0) + end, y, t + 1 - end, 1, H); box(c, 9 + a + end, y, 1, 1, HL); box(c, 10 + a + (y > 24 ? 1 : 0), y, 1, 1, HD);
      box(c, 29 + b - t + (y > 20 ? 1 : 0), y, t + 1 - end, 1, H); box(c, 27 + b, y, 1, 1, HL); box(c, 29 + b + (y > 20 ? 1 : 0) - end, y, 1, 1, HD);
    }
    finish(c, w, h, { rim: [255, 232, 180] });
  }));
  // a bookshop in the street of round 1, with Evie looking out of its window
  tex(scene, 'shop', 128, 84, (c) => {
    const r = rng(11), cols = ['#a8324a', '#2f6a5a', '#d4a72c', '#4a5a94', '#8a5a9a', '#c8703a'];
    box(c, 2, 12, 124, 72, '#1f3f36'); box(c, 4, 14, 120, 70, '#2c5a4c');
    box(c, 10, 36, 72, 38, '#d4a72c'); box(c, 12, 38, 68, 34, '#ffdf8e'); box(c, 12, 38, 68, 8, '#ffedb8');
    c.drawImage(scene.textures.get('evie0').getSourceImage(), 4, 0, 30, 32, 32, 40, 30, 32);
    [[13, 31], [62, 80]].forEach(([a, b]) => [55, 72].forEach((base) => { for (let x = a; x < b - 2;) { const w = 3 + Math.floor(r() * 2), h = 8 + Math.floor(r() * 5); box(c, x, base - h, w, h, cols[Math.floor(r() * 6)]); box(c, x, base - h + 2, w, 1, '#ffe9b0'); x += w; } box(c, a, base, b - a, 1, '#7a4e30'); }));
    box(c, 25, 62, 1, 9, '#1c1a22'); box(c, 22, 70, 7, 2, '#1c1a22'); disc(c, 25, 56, 3, '#1c1a22'); box(c, 22, 56, 7, 5, '#1c1a22'); box(c, 23, 54, 2, 4, '#5c5a68'); box(c, 22, 59, 7, 1, '#3fb0e8'); box(c, 23, 61, 5, 1, '#1c1a22');      // her microphone
    box(c, 8, 72, 76, 4, '#5a3a24'); box(c, 8, 71, 76, 2, '#f4f8ff');
    box(c, 92, 38, 26, 46, '#5c1626'); box(c, 94, 40, 22, 44, '#7d2035'); box(c, 97, 43, 16, 16, '#ffdf8e'); box(c, 104, 43, 2, 16, '#7d2035'); box(c, 112, 64, 2, 3, '#ffd84a');
    disc(c, 105, 51, 5, '#1f7a3a'); disc(c, 105, 51, 2, '#ffdf8e'); box(c, 104, 55, 3, 2, '#d8322e');
    for (let x = 4; x < 124; x += 8) { box(c, x, 28, 8, 7, (x / 8) % 2 < 1 ? '#a8324a' : '#f3e6c4'); box(c, x + 1, 35, 6, 1, (x / 8) % 2 < 1 ? '#a8324a' : '#f3e6c4'); }
    box(c, 0, 6, 128, 22, '#d4a72c'); box(c, 2, 8, 124, 18, '#3d0f1b');
    box(c, 0, 2, 128, 5, '#f4f8ff'); for (let x = 3; x < 126; x += 9) box(c, x, 7, 3 + (x % 4), 2, '#f4f8ff');
  });
}

export function buildStoryTextures(scene) { office(scene); bedroom(scene); dining(scene); evie(scene); }
