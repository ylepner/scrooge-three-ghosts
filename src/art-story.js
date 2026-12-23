// Pictures for the two story scenes: Scrooge's bedroom on Christmas morning and the Cratchits' dinner.
import { GROUND_Y } from './config.js';
import { tex, box, limb, rng, finish, nightScrooge, RUN_FRAMES } from './art-hd.js';

export const BEDROOM = { x: 205, y: 250, w: 130, h: 175 };        // the window hole in the bedroom wall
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

export function buildStoryTextures(scene) { bedroom(scene); dining(scene); }
