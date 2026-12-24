import Phaser from 'phaser';
import { setupCam, roundButton, txt, pop, NUM_FONT } from '../ui.js';
import { FAR_H, HD_SCALE, paintPage } from '../art-hd.js';
import { GROUND_Y, JOY } from '../config.js';
import { CHRISTMAS, idOf } from '../christmas.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';
import { session } from '../session.js';
import { h, PAUSE_ICON, btn, overlay, clearUI, root, esc, shuffle, closeSlot } from '../ui/dom.js';
import { showInstructions } from '../ui/menus.js';
import { pauseGame } from '../ui/pause.js';

const BASE = GROUND_Y + 4;          // rooftops stand on the street here
const HOUSE_W = 120;                // 60 px texture drawn at scale 2
const rand = (a, b) => a + Math.random() * (b - a);

// Optional bonus: Scrooge flies over the rooftops on Christmas morning and drops gifts down chimneys.
// Every third chimney is golden: a gift in there opens up and shows a picture of a Christmas word.
export default class Joy extends Phaser.Scene {
  constructor() { super('Joy'); }

  create() {
    setupCam(this);
    clearUI();
    this.running = false; this.paused = false;
    this.t = 0; this.stars = 0; this.cool = 0;
    const seen = (e) => store.data.joySeen.indexOf(e.word);          // -1 = never shown
    this.words = shuffle(shuffle(CHRISTMAS).sort((a, b) => seen(a) - seen(b)).slice(0, JOY.WORDS)); this.wordIdx = 0; this.delivered = [];
    this.houses = []; this.gifts = []; this.nextX = -40; this.chimneyCount = 0; this.goldenMade = 0; this.reveal = null;

    // ----- scenery -----
    paintPage('_j');
    this.add.image(0, 0, 'sky_j').setOrigin(0, 0).setDepth(0);
    this.far = this.add.tileSprite(0, GROUND_Y - 35 - FAR_H, 360, FAR_H, 'far_j').setOrigin(0, 0).setDepth(1);
    this.clouds = [0, 1, 2, 3].map((i) => this.add.image(60 + i * 100, 70 + (i % 2) * 60, 'cloud').setScale(Phaser.Math.FloatBetween(1.2, 1.8)).setAlpha(0.9).setDepth(2));
    this.street = this.add.tileSprite(0, GROUND_Y, 360, 640 - GROUND_Y, 'road_j').setOrigin(0, 0).setDepth(4);
    this.bank = this.add.tileSprite(0, 604, 360, 40, 'bank_j').setOrigin(0, 0).setDepth(33);
    this.snow = this.add.particles(0, -10, 'flake', {
      x: { min: 0, max: 400 }, lifespan: 6500, speedY: { min: 30, max: 70 }, speedX: { min: -30, max: -8 },
      scale: { min: 1, max: 2.2 }, alpha: { min: 0.6, max: 1 }, frequency: 80, quantity: 1,
    }).setDepth(30);
    while (this.nextX < 380) this.spawnHouse();

    // ----- sleigh with Scrooge -----
    this.sleigh = this.add.container(JOY.SLEIGH_X, JOY.SLEIGH_Y).setDepth(20);
    const body = this.add.image(0, 0, 'sleigh').setOrigin(0.5, 0.5).setScale(1.8);
    const scr = this.add.sprite(-8, 22, 'hs_i').setOrigin(0.5, 1).setScale(HD_SCALE);
    scr.setCrop(0, 0, 38, 32);
    this.sleigh.add([scr, body]);
    this.ring = this.add.ellipse(0, JOY.CHIMNEY_Y - 4, 46, 14).setStrokeStyle(3, 0xffd84a, 0.9).setDepth(25);
    this.arrow = txt(this, 0, JOY.CHIMNEY_Y - 34, 'TAP!', 14, '#7a1a2b', { ox: 0.5, oy: 0.5, stroke: '#fff6dc', st: 4 }).setDepth(26).setAlpha(0);

    this.buildHud();
    this.buildControls();
    this.buildPauseButton();

    showInstructions({
      kicker: 'BONUS',
      title: 'Christmas Joy',
      onGo: () => { this.running = true; sfx.play('jingle'); this.hint(); },
      onSkip: () => this.skip(),
    });
  }

  // ---------------------------------------------------------------- UI
  buildHud() {
    const ink = '#7a1a2b', edge = '#fff6dc';
    this.add.image(20, 20, 'star').setScale(1.8).setDepth(50);
    this.starText = txt(this, 36, 9, 'x 0', 18, ink, { stroke: edge, st: 4, font: NUM_FONT }).setDepth(50);
    this.add.rectangle(12, 48, 160, 7, 0xffffff, 0.6).setOrigin(0, 0.5).setDepth(50);
    this.bar = this.add.rectangle(12, 48, 1, 7, 0xd8322e).setOrigin(0, 0.5).setDepth(51);
    this.add.image(186, 48, 'gift0').setScale(1.2).setDepth(50);
    this.wordCount = txt(this, 196, 41, `0/${JOY.WORDS}`, 14, ink, { stroke: edge, st: 3, font: NUM_FONT }).setDepth(50);
  }

  buildControls() {
    roundButton(this, 180, 568, 40, 0xd8322e, 0x7a1a2b, [this.add.image(0, -8, 'gift0').setScale(2.4), txt(this, 0, 20, 'DROP', 12, '#fff6dc', { ox: 0.5, oy: 0.5, stroke: '#7a1a2b', st: 3 })]);
    this.input.on('pointerdown', () => this.drop());
    ['SPACE', 'UP', 'ENTER', 'DOWN'].forEach((k) => this.input.keyboard.on(`keydown-${k}`, () => this.drop()));
  }

  buildPauseButton() {
    const b = h('button', 'hud-btn', PAUSE_ICON);
    b.type = 'button'; b.dataset.slot = 'hud'; b.setAttribute('aria-label', 'Pause');
    b.addEventListener('click', () => {
      if (!this.running || this.paused) return;
      this.paused = true;
      pauseGame(this, { onResume: () => { this.paused = false; }, onMenu: () => this.toMenu(), onSkip: () => this.skip() });
    });
    root().appendChild(b);
  }

  hint() {
    const t = txt(this, 180, 120, 'Tap when a chimney reaches the ring.\nGolden chimneys open a surprise!', 13, '#7a1a2b', { ox: 0.5, oy: 0.5, align: 'center', stroke: '#fff6dc', st: 4 }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, delay: 4500, duration: 600, onComplete: () => t.destroy() });
  }

  toMenu() { clearUI(); this.scene.start('Menu'); }
  skip() { clearUI(); this.scene.start('Dinner'); }

  // ---------------------------------------------------------------- world
  spawnHouse() {
    const i = Phaser.Math.Between(0, 4);
    const spr = this.add.image(this.nextX, BASE, 'jh' + i).setOrigin(0, 1).setScale(2).setDepth(5);
    const cx = [14, 46, 30, 44, 17][i];
    this.chimneyCount += 1;
    // golden chimneys only while playing: none may pass by behind the start card
    const golden = this.running && this.chimneyCount % JOY.GOLDEN_EVERY === 0 && this.goldenMade < JOY.WORDS;
    const rec = { spr, cx, golden };
    if (golden) {
      this.goldenMade += 1;
      rec.halo = this.add.image(0, 0, 'glow').setScale(2.2).setDepth(6).setBlendMode(1).setAlpha(0.85);
      rec.star = this.add.image(0, 0, 'star').setScale(1.5).setDepth(7);
    }
    this.houses.push(rec);
    const gap = rand(18, 60);
    if (Math.random() < 0.55) {
      const tr = this.add.image(this.nextX + HOUSE_W + gap / 2, BASE, 'xtree').setOrigin(0.5, 1).setScale(2).setDepth(5);
      this.houses.push({ spr: tr, cx: -1 });
    }
    this.nextX += HOUSE_W + gap;
  }

  speed() { return Phaser.Math.Linear(JOY.SPEED_START, JOY.SPEED_END, Math.min(1, this.t / JOY.DURATION)); }

  drop() {
    if (!this.running || this.paused) return;
    if (this.reveal) {                                               // a tap closes the picture, but not a hasty tap right after it opened
      if (this.reveal.t > JOY.REVEAL_MIN) { this.endPicture(); this.cool = JOY.COOLDOWN; }
      return;
    }
    if (this.cool > 0) return;
    this.cool = JOY.COOLDOWN;
    const g = this.add.image(JOY.SLEIGH_X + 6, this.sleigh.y + 20, 'gift' + Phaser.Math.Between(0, 3)).setScale(2).setDepth(22);
    this.gifts.push({ g, y: g.y, x: g.x, vy: 0, done: false });
    sfx.play('throw');
  }

  deliver(gift, chim) {
    gift.done = true;
    const o = chim.o;
    const perfect = Math.abs(gift.g.x - chim.x) < 7;
    const gain = (o.golden ? 3 : 1) + (perfect ? 1 : 0);
    this.stars += gain;
    sfx.play('jingle');
    this.tweens.add({ targets: gift.g, scale: 0.4, y: gift.g.y + 22, alpha: 0, duration: 260, onComplete: () => gift.g.destroy() });
    for (let i = 0; i < 8; i++) {
      const s = this.add.image(chim.x, JOY.CHIMNEY_Y, 'spark').setScale(1.8).setDepth(70).setTint(0xffd84a);
      this.tweens.add({ targets: s, x: chim.x + Phaser.Math.Between(-40, 40), y: JOY.CHIMNEY_Y - Phaser.Math.Between(20, 70), alpha: 0, duration: 600, onComplete: () => s.destroy() });
    }
    const star = this.add.image(chim.x, JOY.CHIMNEY_Y - 10, 'star').setScale(1.8).setDepth(80);
    this.tweens.add({ targets: star, x: 20, y: 20, duration: 700, ease: 'Cubic.easeIn', onComplete: () => star.destroy() });
    pop(this, chim.x, JOY.CHIMNEY_Y - 40, perfect ? `Perfect! +${gain}` : `+${gain}`, '#d8322e', { font: NUM_FONT });
    if (o.golden && !o.used) { o.used = true; o.halo?.destroy(); o.star?.destroy(); this.showPicture(this.words[this.wordIdx++]); }
  }

  // The gift opens: the world almost stops and a big picture card shows the word. Dropping is blocked meanwhile.
  showPicture(entry) {
    this.delivered.push(entry.word); store.sawJoy(entry.word);
    this.wordCount.setText(`${this.delivered.length}/${JOY.WORDS}`);
    sfx.voice(entry.word);
    const shade = this.add.rectangle(180, 320, 360, 640, 0x20103a, 0).setDepth(88);
    this.tweens.add({ targets: shade, fillAlpha: 0.38, duration: 250 });
    const c = this.add.container(180, 300).setDepth(95).setScale(0.6).setAlpha(0);
    const w = 270, hh = 250;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25); g.fillRoundedRect(-w / 2 + 3, -hh / 2 + 6, w, hh, 16);
    g.fillStyle(0xfff6dc, 1); g.fillRoundedRect(-w / 2, -hh / 2, w, hh, 16);
    g.lineStyle(4, 0xd4a72c, 1); g.strokeRoundedRect(-w / 2, -hh / 2, w, hh, 16);
    g.lineStyle(1.5, 0xd8322e, 0.6); g.strokeRoundedRect(-w / 2 + 6, -hh / 2 + 6, w - 12, hh - 12, 12);
    const rays = this.add.image(0, -50, 'glow').setScale(4.6).setAlpha(0.7).setBlendMode(1);
    const pic = this.add.image(0, -50, 'ic_' + idOf(entry.word)).setScale(4);
    const t1 = txt(this, 0, 50, entry.word.toUpperCase(), 28, '#7a1a2b', { ox: 0.5, oy: 0.5, st: 0 });
    const t2 = txt(this, 0, 90, entry.def, 12, '#4a3a2a', { ox: 0.5, oy: 0.5, st: 0, w: 230, align: 'center' });
    const t3 = txt(this, 0, 146, 'tap to continue', 14, '#fff6dc', { ox: 0.5, oy: 0.5 }).setAlpha(0);
    this.tweens.add({ targets: t3, alpha: 1, delay: 1000, duration: 500 });
    c.add([g, rays, pic, t1, t2, t3]);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: pic, y: -56, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.reveal = { t: 0, c, shade };
  }

  endPicture() {
    const { c, shade } = this.reveal; this.reveal = null;
    this.tweens.add({ targets: c, alpha: 0, scale: 0.8, duration: 250, onComplete: () => c.destroy() });
    this.tweens.add({ targets: shade, fillAlpha: 0, duration: 250, onComplete: () => shade.destroy() });
  }

  finish() {
    this.running = false;
    sfx.play('win');
    this.cameras.main.flash(500, 255, 240, 190);
    const t = txt(this, 180, 250, 'Merry Christmas!', 30, '#d8322e', { ox: 0.5, oy: 0.5, stroke: '#fff6dc', st: 6 }).setDepth(95);
    this.tweens.add({ targets: t, scale: 1.15, duration: 400, yoyo: true, repeat: 2 });
    this.time.delayedCall(2200, () => this.showEnd());
  }

  showEnd() {
    document.querySelectorAll('[data-slot="hud"]').forEach((n) => n.remove());
    const score = this.stars * JOY.SCORE_STAR;
    session.add('joy', 'Christmas Joy', score, [], 0);
    store.addRound('joy', score);
    const c = h('div', 'card');
    c.innerHTML = `<h2>Christmas Joy!</h2><div class="ornament">&#10043; &#10043; &#10043;</div>
      <div class="scorebox">&#9733; ${this.stars}</div><div>stars collected</div>
      ${this.delivered.length ? '<p style="margin-bottom:2px">Christmas words you found</p><small>Tap a word to see and hear it again.</small><div class="chips"></div>' : ''}`;
    this.delivered.forEach((word) => {
      const b = h('button', 'chip ok', esc(word));
      b.type = 'button'; b.addEventListener('click', () => this.showAgain(word));
      c.querySelector('.chips').appendChild(b);
    });
    c.appendChild(btn('CONTINUE', '', () => this.skip()));
    c.appendChild(btn('PLAY AGAIN', 'ghost', () => { clearUI(); this.scene.restart(); }));
    overlay(c, { slot: 'results' });
  }

  // The picture card once more, from the list of words; a tap anywhere closes it.
  showAgain(word) {
    const { def } = this.words.find((w) => w.word === word);
    sfx.heal(); sfx.voice(word);
    const pic = this.textures.get('ic_' + idOf(word)).getSourceImage().toDataURL();
    const c = h('div', 'card pic-card', `<img src="${pic}" alt=""/><h2>${esc(word)}</h2><p>${esc(def)}</p><small>tap to continue</small>`);
    overlay(c, { slot: 'pic' });
    root().querySelector('[data-slot="pic"]').addEventListener('click', () => closeSlot('pic'));
  }

  // ---------------------------------------------------------------- loop
  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    const k = !this.reveal ? 1 : this.reveal.t < JOY.SLOW_S ? JOY.SLOW : 0;   // a picture is shown: slow motion, then everything waits
    const V = this.running && !this.paused ? this.speed() * k : (this.running ? 0 : 60);
    const wdt = dt * k;
    this.far.tilePositionX += V * dt * 0.1;
    this.street.tilePositionX += V * dt; this.bank.tilePositionX += V * dt * 1.35;
    this.clouds.forEach((c, i) => { c.x -= (6 + i * 3) * dt + V * dt * 0.05; if (c.x < -60) c.x = 430; });
    this.houses = this.houses.filter((o) => {
      o.spr.x -= V * dt;
      if (o.golden && !o.used) {
        const cxp = o.spr.x + o.cx * 2;
        o.halo.setPosition(cxp, JOY.CHIMNEY_Y - 6).setAlpha(0.6 + Math.sin(time / 180) * 0.25);
        o.star.setPosition(cxp, JOY.CHIMNEY_Y - 34 + Math.sin(time / 240) * 4).setRotation(Math.sin(time / 300) * 0.2);
      }
      if (o.spr.x < -140) { o.spr.destroy(); o.halo?.destroy(); o.star?.destroy(); return false; }
      return true;
    });
    this.nextX -= V * dt;
    while (this.nextX < 400) this.spawnHouse();

    this.sleigh.y = JOY.SLEIGH_Y + Math.sin(time / 420) * 5;
    this.sleigh.rotation = Math.sin(time / 600) * 0.03;

    // golden ring: where a chimney opening must be right now for a gift dropped this instant to land in it
    const nominal = this.running ? this.speed() : 60;
    const gy0 = this.sleigh.y + 20, gx0 = JOY.SLEIGH_X + 6;
    const tFall = Math.sqrt(2 * (JOY.CHIMNEY_Y - gy0) / JOY.GRAVITY);
    const ringX = gx0 + (nominal + JOY.GIFT_DRIFT) * tFall;
    this.ring.setPosition(ringX, JOY.CHIMNEY_Y - 4);
    const chimneys = this.houses.filter((o) => o.cx >= 0).map((o) => ({ x: o.spr.x + o.cx * 2, o }));
    const near = chimneys.find((c) => Math.abs(c.x - ringX) < 20);
    this.ring.setScale(near ? 1.25 + Math.sin(time / 90) * 0.1 : 1);
    this.arrow.setText(near && near.o.golden ? 'GOLDEN!' : 'TAP!').setPosition(ringX, JOY.CHIMNEY_Y - 36).setAlpha(near && this.running && !this.reveal ? 1 : 0);

    if (!this.running || this.paused) return;

    if (this.reveal) this.reveal.t += dt;                        // the picture stays until the player taps
    this.t += wdt; this.cool -= dt;
    this.bar.width = Math.max(1, 160 * Math.min(1, this.t / JOY.DURATION));
    this.starText.setText('x ' + this.stars);

    // gifts fall (in slow motion too)
    this.gifts = this.gifts.filter((gf) => {
      if (gf.done) return false;
      const prev = gf.y;
      gf.vy += JOY.GRAVITY * wdt; gf.y += gf.vy * wdt; gf.x += JOY.GIFT_DRIFT * wdt;
      gf.g.setPosition(gf.x, gf.y); gf.g.rotation += wdt * 3;
      if (prev < JOY.CHIMNEY_Y && gf.y >= JOY.CHIMNEY_Y) {
        const hit = chimneys.find((c) => Math.abs(gf.x - c.x) <= JOY.HIT_R);
        if (hit) { this.deliver(gf, hit); return false; }
      }
      if (gf.y > JOY.CHIMNEY_Y + 44) {          // missed: it plops into the snow, nothing is lost
        sfx.play('plop');
        const s = this.add.image(gf.x, JOY.CHIMNEY_Y + 40, 'flake').setScale(5).setDepth(70).setAlpha(0.9);
        this.tweens.add({ targets: s, scale: 12, alpha: 0, duration: 400, onComplete: () => s.destroy() });
        gf.g.destroy(); return false;
      }
      return true;
    });

    if (this.t >= JOY.DURATION && !this.reveal) this.finish();
  }
}
