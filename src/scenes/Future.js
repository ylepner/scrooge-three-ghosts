import Phaser from 'phaser';
import { setupCam, txt, pop, bubble, NUM_FONT } from '../ui.js';
import { HD_SCALE, GHOST_FRAMES } from '../art-hd.js';
import { buildWorld } from '../world.js';
import { GROUND_Y, L3 } from '../config.js';
import { wordsForRound3, distractors } from '../words.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';
import { h, PAUSE_ICON, clearUI, closeSlot, root } from '../ui/dom.js';
import { showInstructions } from '../ui/menus.js';
import { pauseGame } from '../ui/pause.js';
import { session } from '../session.js';

const FEET = GROUND_Y + 6;
const SCROOGE_X = 180;
const GHOST_FAR = 200;   // distance from Scrooge when the ghost is far away
const GHOST_NEAR = 54;   // ...and when it is right next to him
const GRAVE_X = 78;       // the open grave on the left
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const SCREAMS = ['Aaah!', 'Noooo!', 'Help!', 'Aaaaah!', 'Let go!'];
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

export default class Future extends Phaser.Scene {
  constructor() { super('Future'); }

  create() {
    setupCam(this);
    clearUI();
    this.world = buildWorld(this, '_f');
    this.world.snow.setAlpha(0.5); this.world.snowNear.setAlpha(0.4);

    // ----- state -----
    this.running = false; this.paused = false;
    this.words = wordsForRound3(); this.idx = -1;
    this.threat = L3.THREAT_START; this.shownThreat = -0.3;   // the ghost glides in from the right
    this.side = 1; this.sw = null; this.gr = null; this.hurtT = 0;
    this.act = null; this.graveUp = false; this.graveReady = false; this.trembling = false; this.scareT = 2.5; this.lastKind = '';
    this.gold = session.goldTotal() || L3.DEMO_GOLD;
    this.score = 0; this.answers = []; this.caught = 0;
    this.phase = 'talk'; this.timer = 0.8; this.total = 1; this.cur = null; this.opts = [];

    // ----- sprites -----
    this.aura = this.add.image(0, 0, 'glowBlue').setScale(7).setAlpha(0.1).setDepth(7).setBlendMode(1);
    this.ghost = this.add.sprite(GHOST_FAR, FEET + 4, 'hf0').setOrigin(0.56, 1).setScale(HD_SCALE).setDepth(9);
    this.player = this.add.sprite(SCROOGE_X, FEET + 2, 'hs_i').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(10);
    this.add.image(SCROOGE_X, FEET + 1, 'shadow_hd').setDepth(8);
    // open grave with a tombstone (it appears during the opening scene)
    this.tomb = this.add.image(44, FEET + 2, 'tomb').setOrigin(0.5, 1).setScale(2.2).setDepth(5).setAlpha(0);
    this.tombText = txt(this, 44, FEET - 50, 'R.I.P.\nEBENEZER\nSCROOGE', 7, '#2a2e40', { ox: 0.5, oy: 0.5, st: 0, align: 'center' }).setDepth(6).setAlpha(0);
    this.hole = this.add.image(GRAVE_X, FEET + 10, 'hole').setScale(1.15).setDepth(5).setAlpha(0);
    this.holeGlow = this.add.image(GRAVE_X, FEET + 4, 'glow').setScale(4.5).setAlpha(0).setDepth(5).setTint(0x66ffaa).setBlendMode(1);
    this.fogs = [];
    for (let i = 0; i < 7; i++) {
      const f = this.add.image(Phaser.Math.Between(0, 400), FEET - Phaser.Math.Between(-5, 40), 'fog')
        .setScale(Phaser.Math.FloatBetween(2.2, 3.6)).setAlpha(Phaser.Math.FloatBetween(0.25, 0.5)).setDepth(i < 5 ? 6 : 35);
      f.vx = Phaser.Math.FloatBetween(6, 16); this.fogs.push(f);
    }
    this.dark = this.add.rectangle(180, 320, 360, 640, 0x000010, 0.2).setDepth(34);
    this.buildHud();
    this.buildPauseButton();
    this.keys = this.input.keyboard;
    for (let n = 1; n <= 4; n++) this.keys.on(`keydown-${['ONE', 'TWO', 'THREE', 'FOUR'][n - 1]}`, () => this.choose(n - 1));

    showInstructions({
      kicker: 'ROUND 3',
      title: 'Memory Rush',
      onGo: () => { this.running = true; sfx.play('rumble'); this.talk(); },
    });
  }

  buildHud() {
    this.scoreText = txt(this, 12, 8, 'SCORE 0', 18, '#c8d6ff', { stroke: '#02030a', font: NUM_FONT }).setDepth(50);
    this.add.image(160, 17, 'coin').setScale(1.8).setDepth(50);
    this.goldText = txt(this, 172, 8, 'x 0', 18, '#ffe27a', { stroke: '#02030a', font: NUM_FONT }).setDepth(50);
    this.countText = txt(this, 12, 30, '', 14, '#b9c7ea', { stroke: '#02030a', font: NUM_FONT }).setDepth(50);
    this.panel = this.add.graphics().setDepth(48).setAlpha(0);
    this.panel.fillStyle(0x000000, 0.35); this.panel.fillRoundedRect(14, 62, 332, 70, 10);
    this.panel.fillStyle(0xdcd0b0, 1); this.panel.fillRoundedRect(12, 58, 332, 70, 10);
    this.panel.lineStyle(3, 0x7a8ab8, 1); this.panel.strokeRoundedRect(12, 58, 332, 70, 10);
    this.clueLabel = txt(this, 178, 66, 'WHICH WORD MEANS', 10, '#34406a', { ox: 0.5, st: 0 }).setDepth(49).setAlpha(0);
    this.clueText = txt(this, 178, 98, '', 13, '#1a1030', { ox: 0.5, oy: 0.5, st: 0, w: 310, align: 'center' }).setDepth(49).setAlpha(0);
    this.timeBar = this.add.rectangle(22, 122, 312, 4, 0x9fb0ff).setOrigin(0, 0.5).setDepth(49).setAlpha(0);
  }

  buildPauseButton() {
    const b = h('button', 'hud-btn', PAUSE_ICON);
    b.type = 'button'; b.dataset.slot = 'hud'; b.setAttribute('aria-label', 'Pause');
    b.addEventListener('click', () => {
      if (!this.running || this.paused) return;
      this.paused = true;
      pauseGame(this, { onResume: () => { this.paused = false; }, onMenu: () => this.toMenu(), onSkip: () => this.skip(), skipLabel: 'SKIP ROUND' });
    });
    root().appendChild(b);
  }

  toMenu() { clearUI(); this.scene.start('Menu'); }
  skip() { clearUI(); this.scene.start('Morning'); }          // from the pause menu: no points for this round

  // ---------------------------------------------------------------- opening scene
  // The ghost appears, Scrooge offers all his money, the ghost takes it, says it changes nothing, and a grave opens.
  talk() {
    const wait = (ms) => new Promise((res) => this.time.delayedCall(ms, res));
    const say = (fn, ms) => { fn(); return wait(ms + 350); };
    this.talkBits = [];                                              // bubbles and coins to clear on skip
    this.buildSkipButton();
    const scrooge = (text, ms) => say(() => this.talkBits.push(bubble(this, SCROOGE_X + 6, FEET - 70, text, ms, { w: 190 })), ms);
    const ghost = (text, ms) => say(() => this.talkBits.push(bubble(this, this.ghost.x - 10, FEET - 128, text, ms, { w: 190, fill: 0x1a1a2a, stroke: 0x7a8ab8, color: '#dfe6ff' })), ms);
    (async () => {
      this.cameras.main.shake(400, 0.003);
      await wait(1700);                                              // the ghost glides in
      this.trembling = true;                                         // Scrooge shakes from now on
      await scrooge('Ghost of the Future! I fear you more than any spectre I have seen.', 3800);   // Dickens, Stave IV
      await scrooge('I can pay you! Please!', 2000);
      await ghost('You can.', 1400);
      await this.giveGold();
      await ghost('But it changes nothing.', 2300);
      await this.riseGrave();                                        // and an open grave appears on the left
      await wait(500);
      this.startHunt();
    })();
  }

  startHunt() {
    if (this.phase !== 'talk') return;                               // only once
    closeSlot('skip');
    this.shout();
    this.phase = 'wait'; this.timer = 0.9; this.scareT = 3.5;
  }

  buildSkipButton() {
    const b = h('button', 'skip-btn', 'skip dialog');                 // quiet on purpose: the scene is worth watching
    b.type = 'button'; b.dataset.slot = 'skip';
    b.addEventListener('click', () => { if (this.phase === 'talk' && !this.paused) this.skipTalk(); });
    root().appendChild(b);
  }

  // Jump to the end of the opening scene: money gone, grave open, the hunt begins.
  skipTalk() {
    this.time.removeAllEvents(); this.time.clearPendingEvents();     // the waiting dialogue never continues
    this.talkBits.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    this.talkBits = [];
    this.tweens.killTweensOf([this.hole, this.tomb, this.tombText, this.holeGlow]);
    this.hole.setScale(1.15).setAlpha(1);
    this.tomb.setAlpha(1).y = FEET + 2;
    this.tombText.setAlpha(1);
    this.gold = 0; this.trembling = true; this.graveUp = true; this.graveReady = true;
    this.startHunt();
  }

  // the grave opens: tombstone rises, dark pit with a sickly green glow
  riseGrave() {
    return new Promise((res) => {
      sfx.play('rumble'); this.cameras.main.shake(1000, 0.005);
      this.graveUp = true;
      this.hole.setScale(0.3, 1.15);
      this.tweens.add({ targets: this.hole, alpha: 1, scaleX: 1.15, duration: 1000 });
      this.tomb.y = FEET + 44;
      this.tweens.add({ targets: this.tomb, alpha: 1, y: FEET + 2, duration: 1100, ease: 'Back.easeOut' });
      this.tweens.add({ targets: this.tombText, alpha: 1, duration: 600, delay: 900 });
      this.tweens.add({ targets: this.holeGlow, alpha: 0.35, duration: 1400 });
      this.time.delayedCall(1900, () => { this.graveReady = true; res(); });
    });
  }

  // every coin flies to the ghost and the purse runs down to zero
  giveGold() {
    return new Promise((res) => {
      const total = this.gold, n = 8, chunk = Math.ceil(total / n);
      for (let i = 0; i < n; i++) {
        const c = this.add.image(SCROOGE_X + 14, FEET - 34, 'coin').setScale(1.8).setDepth(30);
        this.talkBits.push(c);
        const tx = this.ghost.x - 14 + Phaser.Math.Between(-10, 10);
        this.tweens.add({ targets: c, x: tx, duration: 900, delay: i * 200, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: c, y: FEET - 96, duration: 450, delay: i * 200, ease: 'Sine.easeOut', yoyo: true,
          onComplete: () => {
            this.gold = Math.max(0, this.gold - chunk); sfx.play('coin');
            this.sparks(tx, FEET - 70, 3); c.destroy();
          } });
      }
      this.time.delayedCall(n * 200 + 1100, () => { this.gold = 0; res(); });
    });
  }

  // ---------------------------------------------------------------- scares
  // BOO! / WOOO! at the ghost, Scrooge flinches
  shout() {
    const woo = Math.random() < 0.5;
    sfx.play(woo ? 'woo' : 'boo');
    const x = Phaser.Math.Clamp(this.ghost.x, 70, 290), y = Math.max(150, this.ghost.y - 128);
    const t = txt(this, x, y, woo ? 'WOOOOO!' : 'BOO!', woo ? 24 : 32, '#dfe6ff', { ox: 0.5, oy: 0.5, stroke: '#000010', st: 5 }).setDepth(95);
    this.tweens.add({ targets: t, scale: 1.35, duration: 220, yoyo: true });
    this.tweens.add({ targets: t, alpha: 0, y: y - 18, delay: 700, duration: 500, onComplete: () => t.destroy() });
    this.hurtT = Math.max(this.hurtT, 0.5);
    this.cameras.main.shake(220, 0.004);
    if (Math.random() < 0.6) bubble(this, SCROOGE_X, FEET - 78, pick(['Eek!', 'Aah!', 'Oh no!', 'Don\'t!']), 900, { w: 90, size: 14 });
  }

  // an unexpected appearance from somewhere new
  doScare() {
    const kinds = this.graveUp ? ['teleport', 'drop', 'grave', 'teleport', 'swoop'] : ['teleport', 'drop', 'swoop'];
    let kind = pick(kinds);
    if (kind === this.lastKind) kind = pick(kinds);
    this.lastKind = kind;
    if (kind === 'swoop') { this.sw = { t: 0, dur: 0.8, from: this.side, shout: true }; sfx.play('whoosh'); return; }
    this.act = { kind, t: 0, dur: kind === 'grave' ? 2.1 : 1.0, toSide: Math.random() < 0.5 ? -1 : 1, moved: false, fired: false };
  }

  sparks(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      const s = this.add.image(x, y, 'spark').setScale(1.6).setDepth(70).setTint(0x9fb0ff);
      this.tweens.add({ targets: s, x: x + Phaser.Math.Between(-25, 25), y: y + Phaser.Math.Between(-25, 15), alpha: 0, duration: 450, onComplete: () => s.destroy() });
    }
  }

  // ---------------------------------------------------------------- questions
  nextQuestion() {
    this.idx += 1;
    if (this.idx >= this.words.length) return this.finish();
    // the ghost often flies over Scrooge to the other side
    if (this.idx > 0 && !this.sw && !this.gr && Math.random() < 0.8) { this.sw = { t: 0, dur: 0.95, from: this.side }; sfx.play('whoosh'); }
    const entry = this.words[this.idx];
    const n = L3.OPTIONS[this.idx];
    const list = shuffle([entry, ...distractors(entry, n - 1)]);
    this.cur = { entry, done: false };
    this.total = L3.TIME[this.idx]; this.timer = this.total;
    this.countText.setText(`${this.idx + 1} / ${this.words.length}`);
    this.clueText.setText(entry.clue || entry.def);
    this.tweens.add({ targets: [this.panel, this.clueLabel, this.clueText, this.timeBar], alpha: 1, duration: 200 });
    this.buildOptions(list);
    this.phase = 'ask';
  }

  buildOptions(list) {
    this.opts.forEach((o) => o.c.destroy());
    const cols = 2, bw = 160, bh = 52, gx = 12, gy = 10, y0 = 508;
    this.opts = list.map((w, i) => {
      const r = Math.floor(i / cols), col = i % cols;
      const inLast = list.length - r * cols;                       // lone last button is centred
      const x = inLast === 1 ? 180 : 180 + (col === 0 ? -(bw + gx) / 2 : (bw + gx) / 2);
      const y = y0 + r * (bh + gy) + bh / 2;
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.4); g.fillRoundedRect(-bw / 2 + 2, -bh / 2 + 4, bw, bh, 10);
      g.fillStyle(0x2a3358, 1); g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      g.lineStyle(2.5, 0x8a9ad0, 1); g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      const t = txt(this, 0, 0, w.form, 19, '#eef2ff', { ox: 0.5, oy: 0.5, stroke: '#0a0e24' });
      const c = this.add.container(x, y, [g, t]).setDepth(60).setScale(0.9).setAlpha(0);
      this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 180, delay: i * 40 });
      const zone = this.add.zone(x, y, bw, bh).setInteractive().setDepth(61);
      zone.on('pointerdown', () => this.choose(i));
      return { c, g, t, zone, entry: w, ok: w === this.cur.entry, x, y, w: bw, h: bh };
    });
  }

  choose(i) {
    if (!this.running || this.paused || this.phase !== 'ask') return;
    const o = this.opts[i];
    if (!o) return;
    sfx.play('click');
    this.resolve(o.ok, o);
  }

  resolve(correct, picked) {
    if (this.cur.done) return;
    this.cur.done = true;
    this.phase = 'between'; this.pause = correct ? L3.PAUSE : L3.PAUSE_WRONG;
    const entry = this.cur.entry;
    this.answers.push({ form: entry.form, correct });
    this.time.delayedCall((correct ? L3.VOICE_AT : L3.VOICE_AT_WRONG) * 1000, () => sfx.voice(entry.form));
    const left = this.timer / this.total;
    this.opts.forEach((o) => {
      o.zone.disableInteractive();
      if (o.ok) o.g.clear().fillStyle(0x2d7a3a, 1).fillRoundedRect(-o.w / 2, -o.h / 2, o.w, o.h, 10).lineStyle(3, 0xb6ffb0, 1).strokeRoundedRect(-o.w / 2, -o.h / 2, o.w, o.h, 10);
      else if (o === picked) o.g.clear().fillStyle(0x7a2d3a, 1).fillRoundedRect(-o.w / 2, -o.h / 2, o.w, o.h, 10).lineStyle(3, 0xffb0b0, 1).strokeRoundedRect(-o.w / 2, -o.h / 2, o.w, o.h, 10);
      else o.c.setAlpha(0.45);
    });
    if (correct) {
      const bonus = left > 0.5 ? L3.SCORE_FAST : 0;
      this.score += L3.SCORE_RIGHT + bonus;
      this.threat = Math.max(0.05, this.threat + L3.THREAT_RIGHT);
      sfx.play('good');
      pop(this, 180, 300, `+${L3.SCORE_RIGHT + bonus}`, '#9be29b', { font: NUM_FONT });
      this.banner('You know it!', '#b6ffb0');
      this.cameras.main.flash(160, 190, 210, 255);
    } else {
      this.threat += L3.THREAT_WRONG;
      sfx.play('soft');
      this.grab();
      this.banner(picked ? 'Not quite. Good effort!' : "Time's up. Good effort!", '#ffe0a0');
      this.hint(entry);
    }
    if (this.threat >= 1) this.onCaught();
  }

  // the ghost dashes in from its side and grabs Scrooge, who screams
  grab() {
    if (this.sw) { this.side = -this.sw.from; this.sw = null; }
    if (this.act) { this.act = null; this.ghost.setCrop(); this.ghost.setAlpha(1); }
    this.gr = { t: 0, dur: 0.9, hit: false };
    sfx.play('whoosh'); sfx.play('boo');
  }

  scare() {
    this.hurtT = 0.7;
    sfx.play('scream');
    this.cameras.main.shake(260, 0.006);
    this.cameras.main.flash(180, 30, 30, 90);
    bubble(this, SCROOGE_X, FEET - 78, Phaser.Utils.Array.GetRandom(SCREAMS), 1100, { w: 110, size: 14 });
  }

  hint(entry) {
    const t = txt(this, 180, 332, `${entry.form}: ${entry.def}`, 13, '#fff2cf', { ox: 0.5, oy: 0, w: 300, align: 'center', st: 4 }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, delay: L3.PAUSE_WRONG * 1000 - 300, duration: 300, onComplete: () => t.destroy() });
  }

  onCaught() {
    this.caught += 1;
    this.threat = L3.CAUGHT_RESET;
    this.score = Math.max(0, this.score + L3.SCORE_CAUGHT);
    this.cameras.main.flash(400, 20, 20, 60);
    const t = txt(this, 180, 230, 'The ghost is very close...\nStay calm and keep going!', 15, '#c8d6ff', { ox: 0.5, oy: 0.5, align: 'center' }).setDepth(92);
    this.tweens.add({ targets: t, alpha: 0, delay: 1100, duration: 400, onComplete: () => t.destroy() });
  }

  banner(text, color) {
    const t = txt(this, 180, 262, text, 22, color, { ox: 0.5, oy: 0.5, stroke: '#02030a', st: 4 }).setDepth(90);
    this.tweens.add({ targets: t, y: 242, alpha: 0, delay: 600, duration: 700, onComplete: () => t.destroy() });
  }

  finish() {
    this.running = false; this.phase = 'done';
    this.score += L3.SCORE_FINISH;
    sfx.play('win');
    this.cameras.main.flash(600, 255, 240, 200);
    this.tweens.add({ targets: [this.ghost, this.aura], alpha: 0, duration: 1300 });
    this.tweens.add({ targets: this.dark, alpha: 0, duration: 1300 });
    this.banner('The shadow fades...', '#fff2cf');
    this.time.delayedCall(2200, () => this.showEnd());
  }

  showEnd() {
    document.querySelectorAll('[data-slot="hud"]').forEach((n) => n.remove());
    store.addRound('future', this.score);
    session.add('future', 'Christmas Yet to Come', this.score, this.answers);
    clearUI(); this.scene.start('Morning');   // he wakes up, then the bonus round, the dinner and the game summary
  }

  // ---------------------------------------------------------------- loop
  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    this.world.update(dt, 8);
    this.fogs.forEach((f) => { f.x -= f.vx * dt; if (f.x < -90) f.x = 450; });

    if (this.running && !this.paused) {
      if (this.phase === 'wait') {
        this.timer -= dt; if (this.timer <= 0) this.nextQuestion();
      } else if (this.phase === 'ask') {
        this.timer -= dt;
        if (!this.act && !this.sw && !this.gr && this.timer > 1.2) { this.scareT -= dt; if (this.scareT <= 0) { this.doScare(); this.scareT = rand(2.2, 3.8); } }
        this.threat += (L3.THREAT_CREEP / this.total) * dt;      // the ghost drifts closer while you think
        if (this.timer <= 0) this.resolve(false, null);
        if (this.timer < 2 && Math.floor(this.timer * 2) !== Math.floor((this.timer + dt) * 2)) sfx.play('tick');
      } else if (this.phase === 'between') {
        this.pause -= dt;
        if (this.pause <= 0) {
          this.opts.forEach((o) => this.tweens.add({ targets: o.c, alpha: 0, duration: 150, onComplete: () => o.c.destroy() }));
          this.opts = [];
          this.tweens.add({ targets: [this.panel, this.clueLabel, this.clueText, this.timeBar], alpha: 0, duration: 150 });
          this.phase = 'wait'; this.timer = 0.25;
        }
      }
    }

    // time bar
    const frac = Phaser.Math.Clamp(this.phase === 'ask' ? this.timer / this.total : 0, 0, 1);
    this.timeBar.width = Math.max(1, 312 * frac);
    this.timeBar.fillColor = frac > 0.5 ? 0x9fb0ff : frac > 0.25 ? 0xffc46a : 0xff6a6a;

    // the ghost's distance from Scrooge follows the threat; it can fly over to the other side and grab
    this.threat = Phaser.Math.Clamp(this.threat, 0, 1);
    this.shownThreat += (this.threat - this.shownThreat) * Math.min(1, dt * 3.5);
    const dist = Phaser.Math.Linear(GHOST_FAR, GHOST_NEAR, this.shownThreat);
    let gx = SCROOGE_X + this.side * dist;
    let gy = FEET + 4 + Math.sin(time / 700) * 3;
    let face = this.side;
    if (this.sw) {
      this.sw.t += dt;
      const p = Math.min(1, this.sw.t / this.sw.dur), e = p * p * (3 - 2 * p);
      gx = Phaser.Math.Linear(SCROOGE_X + this.sw.from * dist, SCROOGE_X - this.sw.from * dist, e);
      gy -= Math.sin(Math.PI * p) * 95;
      face = p < 0.5 ? this.sw.from : -this.sw.from;
      if (p >= 1) { this.side = -this.sw.from; if (this.sw.shout) this.shout(); this.sw = null; }
    }
    if (this.gr) {
      this.gr.t += dt;
      const p = this.gr.t / this.gr.dur;
      const reach = p < 0.4 ? p / 0.4 : Math.max(0, 1 - (p - 0.4) / 0.6);
      gx = Phaser.Math.Linear(gx, SCROOGE_X + this.side * 34, reach);
      if (!this.gr.hit && p >= 0.4) { this.gr.hit = true; this.scare(); }
      if (p >= 1) this.gr = null;
    }
    let alpha = 1;
    if (this.act) {
      const ac = this.act; ac.t += dt;
      const p = Math.min(1, ac.t / ac.dur);
      if (ac.kind === 'teleport') {
        if (p < 0.3) alpha = 1 - p / 0.3;
        else {
          if (!ac.moved) { ac.moved = true; this.side = ac.toSide; }
          gx = SCROOGE_X + this.side * dist; face = this.side; alpha = Math.min(1, (p - 0.3) / 0.2);
          if (!ac.fired && p >= 0.55) { ac.fired = true; this.shout(); }
        }
      } else if (ac.kind === 'drop') {
        if (!ac.moved) { ac.moved = true; this.side = ac.toSide; sfx.play('whoosh'); }
        gx = SCROOGE_X + this.side * dist; face = this.side;
        const q = Math.min(1, p / 0.5);
        gy = Phaser.Math.Linear(-170, gy, q * q);
        if (!ac.fired && p >= 0.5) { ac.fired = true; this.shout(); }
      } else if (ac.kind === 'grave') {
        const pr = Math.min(1, p / 0.55);
        if (!ac.moved) { ac.moved = true; sfx.play('rumble'); this.cameras.main.shake(500, 0.004); }
        face = -1;
        if (pr < 1) {
          this.ghost.setCrop(0, 0, this.ghost.width, Math.max(1, this.ghost.height * pr));
          gx = GRAVE_X; gy = FEET + 8 + this.ghost.displayHeight * (1 - pr);
        } else {
          if (!ac.fired) { ac.fired = true; this.ghost.setCrop(); this.side = -1; this.shout(); }
          gx = Phaser.Math.Linear(GRAVE_X, SCROOGE_X - dist, (p - 0.55) / 0.45);
        }
      }
      if (p >= 1) { this.act = null; this.ghost.setCrop(); }
    }
    this.ghost.setTexture('hf' + (Math.floor(time / 190) % GHOST_FRAMES)).setFlipX(face < 0).setAlpha(alpha);
    this.ghost.x = gx; this.ghost.y = gy;
    this.aura.setPosition(gx - face * 6, gy - 70).setAlpha((0.05 + this.shownThreat * 0.18) * alpha);
    this.dark.setAlpha(0.18 + this.shownThreat * 0.3);
    if (this.graveReady) this.holeGlow.setAlpha(0.3 + Math.sin(time / 260) * 0.08);

    // Scrooge trembles when the ghost is near, faces it, and jumps back when grabbed
    if (this.hurtT > 0) this.hurtT -= dt;
    const shake = this.hurtT > 0 ? Math.sin(time / 25) * 3 : (this.shownThreat > 0.6 ? Math.sin(time / 35) * (this.shownThreat - 0.55) * 4 : 0) + (this.trembling ? Math.sin(time / 28) * 1.3 : 0);
    this.player.x = SCROOGE_X + shake;
    this.player.y = FEET + 2 - (this.hurtT > 0 ? Math.abs(Math.sin(this.hurtT * 9)) * 14 : 0);
    this.player.setFlipX(face < 0);
    this.player.setTexture(this.hurtT > 0 || (this.phase === 'between' && !this.answers[this.answers.length - 1]?.correct) ? 'hs_h' : 'hs_i');
    this.scoreText.setText('SCORE ' + this.score);
    this.goldText.setText('x ' + this.gold);
  }
}
