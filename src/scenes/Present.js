import Phaser from 'phaser';
import { setupCam, roundButton, txt, pop, bubble, NUM_FONT } from '../ui.js';
import { PRESENT_HOUSES } from '../art.js';
import { HD_SCALE, RUN_FRAMES, GHOST_FRAMES } from '../art-hd.js';
import { buildWorld } from '../world.js';
import { GROUND_Y, L2 } from '../config.js';
import { wordsForRound2, distractors } from '../words.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';
import { h, PAUSE_ICON, clearUI, root } from '../ui/dom.js';
import { showInstructions, showResults } from '../ui/menus.js';
import { pauseGame } from '../ui/pause.js';
import { session } from '../session.js';

const FEET = GROUND_Y + 6;
const rand = (a, b) => a + Math.random() * (b - a);

export default class Present extends Phaser.Scene {
  constructor() { super('Present'); }

  create() {
    setupCam(this);
    clearUI();
    this.world = buildWorld(this, '_p');
    this.buildStreet();

    // ----- state -----
    this.running = false; this.paused = false;
    this.px = 180; this.targetX = null; this.facing = 1; this.moving = false;
    this.score = 0; this.answers = []; this.gold = 0; this.goldShown = 0;
    this.words = wordsForRound2(L2.CHALLENGES); this.idx = -1;
    this.falling = []; this.phase = 'wait'; this.timer = L2.FIRST_DELAY; this.spawnQ = [];
    this.cur = null; this.wrongHit = false;
    this.toss = 0; this.coins = []; this.coinT = 0; this.coinNext = 0; this.coinsDone = false;
    this.prevBest = store.bestOf('present');
    this.dir = 0;

    // ----- sprites -----
    this.ghost = this.add.sprite(290, 352, 'hp0').setOrigin(0.5, 1).setScale(2).setDepth(1.6);   // a giant standing behind the houses
    this.embers = this.add.particles(0, 0, 'wisp_hd', {
      lifespan: 900, speedX: { min: -18, max: 18 }, speedY: { min: -60, max: -25 }, scale: { start: 0.7, end: 0.1 }, alpha: { start: 0.9, end: 0 },
      frequency: 90, tint: 0xffb040, blendMode: 'ADD',
    }).setDepth(1.7);
    this.torch = this.add.image(0, 0, 'glow').setScale(1.8).setDepth(1.7).setBlendMode(1);
    this.ghostGlow = this.add.image(290, 290, 'glow').setScale(6).setAlpha(0.45).setDepth(1.5).setBlendMode(1);
    this.player = this.add.sprite(this.px, FEET, 'hs_i').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(10);
    this.shadow = this.add.image(this.px, FEET + 1, 'shadow_hd').setDepth(7);
    this.buildHud();
    this.buildControls();
    this.buildPauseButton();

    showInstructions({
      kicker: 'ROUND 2',
      title: 'Word Rain',
      onGo: () => {
        this.running = true;
        this.ghostSays('Come in! and know me better, man!', 2200);          // Stave III
      },
    });
  }

  // ---------------------------------------------------------------- the street wakes up
  // It starts dark; every word caught lights one more thing: five houses, two trees, a star on the tower.
  buildStreet() {
    this.lit = 0;
    this.world.near.setTexture('near_pd').setTint(0x77709a);
    this.gloom = this.add.rectangle(180, 235, 360, 470, 0x17123c, 0.6).setDepth(1.4);
    const y = GROUND_Y - 214;
    let x = 0;
    const houses = PRESENT_HOUSES.map((o) => {
      const img = this.add.image(0, y, 'near_p').setOrigin(0, 0).setCrop(x, 0, o.w, 220).setDepth(2.1).setAlpha(0);
      const spot = { imgs: [img], x: x + o.w / 2, y: y + 110 };
      x += o.w;
      return spot;
    });
    const tree = (tx) => ({ x: tx, y: FEET - 40, imgs: [this.add.image(tx, FEET - 24, 'glow').setScale(2).setDepth(5).setBlendMode(1).setAlpha(0), this.add.image(tx, FEET + 2, 'xtree').setOrigin(0.5, 1).setScale(4).setDepth(5).setAlpha(0)] });
    const star = { x: 131, y: GROUND_Y - 286, imgs: [this.add.image(131, GROUND_Y - 286, 'glow').setScale(2.6).setDepth(1.55).setBlendMode(1).setAlpha(0), this.add.image(131, GROUND_Y - 286, 'star').setScale(2.2).setDepth(1.56).setAlpha(0)] };
    this.lights = [houses[2], houses[0], houses[4], houses[1], houses[3], tree(34), tree(326), star];
  }

  // sparks fly from (x, y) to the next dark spot and light it
  lightNext(x, y) {
    const spot = this.lights[this.lit];
    if (!spot) return;
    this.lit += 1;
    const last = this.lit;
    for (let i = 0; i < 6; i++) {
      const s = this.add.image(x, y, 'glow').setScale(0.35).setDepth(70).setBlendMode(1);
      this.tweens.add({ targets: s, x: spot.x + Phaser.Math.Between(-18, 18), y: spot.y + Phaser.Math.Between(-24, 24), duration: 420 + i * 45, ease: 'Sine.easeIn', onComplete: () => s.destroy() });
    }
    this.time.delayedCall(480, () => {
      sfx.play('jingle'); this.sparks(spot.x, spot.y, 8);
      this.tweens.add({ targets: spot.imgs, alpha: 1, duration: 450 });
      this.tweens.add({ targets: this.gloom, fillAlpha: 0.6 * (1 - last / this.lights.length), duration: 600 });
    });
  }

  torchAt() { return { x: this.ghost.x - 46, y: this.ghost.y - 142 }; }

  ghostSays(text, ms) { bubble(this, this.ghost.x - 8, this.ghost.y - 146, text, ms, { w: 170, size: 13 }); }

  // ---------------------------------------------------------------- a shower of coins, no question
  startCoins() {
    this.phase = 'coins'; this.coinsDone = true; this.coinT = L2.COINS_S; this.coinNext = 0;
    this.banner('Catch the coins!', '#ffe27a');
    this.ghostSays('Ho! Ho! Ho!', 1300);
  }

  updateCoins(dt, time) {
    this.coinT -= dt; this.coinNext -= dt;
    if (this.coinT > 0 && this.coinNext <= 0) {
      this.coinNext = L2.COIN_EVERY; this.toss = 1;
      const from = this.torchAt(), spr = this.add.image(from.x, from.y, 'coin').setScale(2).setDepth(20);
      this.coins.push({ spr, x0: from.x, y0: from.y, x: rand(28, 332), y: from.y, t: 0, ph: Math.random() * 6 });
    }
    this.coins = this.coins.filter((c) => {
      c.t += dt;
      const p = Math.min(1, c.t / L2.TOSS);
      if (p < 1) { c.spr.setPosition(Phaser.Math.Linear(c.x0, c.x, p), c.y0 - Math.sin(p * Math.PI) * 46 - p * 40); c.y = c.y0 - 40; return true; }
      c.y += L2.COIN_SPEED * dt; c.spr.setPosition(c.x, c.y); c.spr.scaleX = 2 * Math.abs(Math.cos(time / 170 + c.ph)) + 0.2;
      if (c.y > FEET - 62 && c.y < FEET && Math.abs(c.x - this.px) < 24) {
        this.gold += 1; this.goldShown = this.gold; sfx.play('coin'); this.sparks(c.x, c.y, 3);
        c.spr.destroy(); return false;
      }
      if (c.y > FEET + 4) { c.spr.destroy(); return false; }
      return true;
    });
    if (this.coinT <= 0 && !this.coins.length) { this.phase = 'between'; this.timer = 0.5; }
  }

  // ---------------------------------------------------------------- HUD
  buildHud() {
    this.scoreText = txt(this, 12, 8, 'SCORE 0', 18, '#fff2cf', { stroke: '#4a1f5a', font: NUM_FONT }).setDepth(50);
    this.countText = txt(this, 12, 30, 'WORD 1/' + L2.CHALLENGES, 14, '#fff2cf', { stroke: '#4a1f5a', font: NUM_FONT }).setDepth(50);
    this.add.image(160, 17, 'coin').setScale(1.8).setDepth(50);
    this.goldText = txt(this, 172, 8, 'x 0', 18, '#ffe27a', { stroke: '#4a1f5a', font: NUM_FONT }).setDepth(50);
    // clue panel
    this.panel = this.add.graphics().setDepth(48);
    this.panel.fillStyle(0x000000, 0.25); this.panel.fillRoundedRect(14, 62, 332, 62, 10);
    this.panel.fillStyle(0xf3e6c4, 1); this.panel.fillRoundedRect(12, 58, 332, 62, 10);
    this.panel.lineStyle(3, 0xd4a72c, 1); this.panel.strokeRoundedRect(12, 58, 332, 62, 10);
    this.panel.setAlpha(0);
    this.clueLabel = txt(this, 178, 63, 'FIND THE WORD THAT MEANS', 10, '#1f4d3a', { ox: 0.5, st: 0 }).setDepth(49).setAlpha(0);
    this.readBar = this.add.rectangle(22, 112, 312, 3, 0xd4a72c).setOrigin(0, 0.5).setDepth(49).setAlpha(0);
    this.clueText = txt(this, 178, 94, '', 13, '#3d0f1b', { ox: 0.5, oy: 0.5, st: 0, w: 310, align: 'center' }).setDepth(49).setAlpha(0);
  }

  buildControls() {
    const mk = (x, y, dirn) => {
      const g = this.add.graphics();                                  // the triangle's centre of mass is the centre of the button
      g.fillStyle(0xf3e6c4, 1); g.fillTriangle(dirn * 17, 0, -dirn * 9, -16, -dirn * 9, 16);
      return roundButton(this, x, y, 38, 0x7d2035, 0x3d0f1b, [g]);
    };
    this.btnL = mk(56, 575, -1); this.btnR = mk(304, 575, 1);
    this.holdL = false; this.holdR = false;
    const zl = this.add.zone(0, 520, 130, 120).setOrigin(0, 0).setInteractive().setDepth(55);
    const zr = this.add.zone(230, 520, 130, 120).setOrigin(0, 0).setInteractive().setDepth(55);
    zl.on('pointerdown', () => { this.holdL = true; }); zl.on('pointerup', () => { this.holdL = false; }); zl.on('pointerout', () => { this.holdL = false; });
    zr.on('pointerdown', () => { this.holdR = true; }); zr.on('pointerup', () => { this.holdR = false; }); zr.on('pointerout', () => { this.holdR = false; });
    this.input.on('pointerup', () => { this.holdL = false; this.holdR = false; });
    // finger / mouse drag anywhere in the play area
    const follow = (p) => { if (p.isDown && p.worldY < 515 && p.worldY > 125) this.targetX = Phaser.Math.Clamp(p.worldX, 24, 336); };
    this.input.on('pointerdown', follow); this.input.on('pointermove', follow);
    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D' });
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
  skip() { clearUI(); this.scene.start('Future'); }          // from the pause menu: no points for this round

  // ---------------------------------------------------------------- challenges
  nextChallenge() {
    this.idx += 1;
    if (this.idx >= this.words.length) return this.finish();
    const entry = this.words[this.idx];
    const count = this.idx < L2.CHALLENGES / 2 ? L2.WORDS_EARLY : L2.WORDS_LATE;
    const list = [entry, ...distractors(entry, count - 1)].sort(() => Math.random() - 0.5);
    // spread across the width: one slot per word, jittered
    const slot = 312 / list.length;
    this.speed = Math.min(L2.SPEED_MAX, L2.SPEED_START + this.idx * L2.SPEED_STEP);
    this.spawnQ = list.map((w, i) => ({ w, x: 24 + slot * i + slot / 2 + rand(-slot * 0.18, slot * 0.18), at: i * L2.STAGGER }));
    this.cur = { entry, resolved: false, firstWrong: false, t: 0 };
    this.countText.setText(`WORD ${this.idx + 1}/${L2.CHALLENGES}`);
    this.clueText.setText(entry.clue || entry.def);
    this.tweens.add({ targets: [this.panel, this.clueLabel, this.clueText, this.readBar], alpha: 1, duration: 250 });
    // give the player time to read the meaning before anything falls
    this.readTotal = L2.READ_BASE + (entry.clue || entry.def).length * L2.READ_PER_CHAR;
    this.timer = this.readTotal;
    this.phase = 'read';
  }

  makeWord(spec) {
    const label = spec.w.form;
    const t = txt(this, 0, 0, label, 17, '#3d0f1b', { ox: 0.5, oy: 0.5, st: 0 });
    const w = Math.max(70, t.width + 22), hgt = 30;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25); g.fillRoundedRect(-w / 2 + 2, -hgt / 2 + 3, w, hgt, 9);
    g.fillStyle(0xfff6dc, 1); g.fillRoundedRect(-w / 2, -hgt / 2, w, hgt, 9);
    g.lineStyle(2.5, 0xd4a72c, 1); g.strokeRoundedRect(-w / 2, -hgt / 2, w, hgt, 9);
    const from = this.torchAt();
    const c = this.add.container(from.x, from.y, [g, t]).setDepth(20).setScale(0.2);
    this.toss = 1; sfx.play('throw');
    return { c, g, t, w, x: spec.x, y: 138, from, fly: 0, ph: Math.random() * 6, entry: spec.w, ok: spec.w === this.cur.entry };
  }

  record(correct) {
    if (this.cur.resolved) return;
    this.cur.resolved = true;
    const first = !this.cur.firstWrong && correct;
    this.answers.push({ form: this.cur.entry.form, correct: first });
  }

  onCatch(wd) {
    if (this.phase !== 'rain') return;
    if (wd.ok) {
      this.record(true);
      this.score += L2.SCORE_RIGHT;
      sfx.play('good');
      setTimeout(() => sfx.voice(wd.entry.form), 250);
      this.sparks(wd.x, wd.y, 10);
      pop(this, wd.x, wd.y - 20, `+${L2.SCORE_RIGHT}`, '#8af58a', { font: NUM_FONT });
      this.gold += L2.GOLD_PER_RIGHT;
      this.flyCoins(wd.x, wd.y);
      this.banner('Brilliant!', '#b6ffb0');
      this.lightNext(wd.x, wd.y);
      if (this.idx % 2 === 0) this.ghostSays('Ho! Ho!', 1000);
      this.cameras.main.flash(180, 255, 235, 170);
      this.endChallenge();
    } else {
      this.cur.firstWrong = true;
      this.score = Math.max(0, this.score + L2.SCORE_WRONG);
      sfx.play('soft');
      pop(this, wd.x, wd.y - 20, 'Not quite. Try again!', '#ffd0a0');
      this.tweens.add({ targets: wd.c, alpha: 0, scale: 0.4, duration: 220, onComplete: () => wd.c.destroy() });
    }
    this.falling = this.falling.filter((f) => f !== wd);
    if (wd.ok) wd.c.destroy();
  }

  // money flies up to the counter
  flyCoins(x, y) {
    for (let i = 0; i < 4; i++) {
      const c = this.add.image(x + (i - 1.5) * 8, y, 'coin').setScale(1.6).setDepth(80);
      this.tweens.add({ targets: c, x: 160, y: 17, duration: 650, delay: i * 70, ease: 'Cubic.easeIn',
        onComplete: () => { c.destroy(); this.goldShown = this.gold; sfx.play('coin'); } });
    }
  }

  onMiss(wd) {
    // the right word reached the ground
    this.record(false);
    sfx.play('soft');
    this.banner(`It was "${this.cur.entry.form}"`, '#ffe9a0');
    this.endChallenge();
  }

  endChallenge() {
    this.phase = 'between'; this.timer = L2.BETWEEN; this.spawnQ = [];
    this.falling.forEach((f) => this.tweens.add({ targets: f.c, alpha: 0, duration: 300, onComplete: () => f.c.destroy() }));
    this.falling = [];
    this.tweens.add({ targets: [this.panel, this.clueLabel, this.clueText, this.readBar], alpha: 0, duration: 300, delay: L2.BETWEEN * 1000 - 400 });
  }

  banner(text, color) {
    const t = txt(this, 180, 250, text, 24, color, { ox: 0.5, oy: 0.5, stroke: '#3a1048', st: 4 }).setDepth(90);
    this.tweens.add({ targets: t, y: 226, alpha: 0, delay: 500, duration: 800, onComplete: () => t.destroy() });
  }

  sparks(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      const s = this.add.image(x, y, 'spark').setScale(1.8).setDepth(70);
      this.tweens.add({ targets: s, x: x + Phaser.Math.Between(-45, 45), y: y + Phaser.Math.Between(-45, 25), alpha: 0, duration: 550, onComplete: () => s.destroy() });
    }
  }

  finish() {
    this.running = false; this.phase = 'done';
    this.score += L2.SCORE_FINISH;
    sfx.play('win');
    this.cameras.main.flash(500, 255, 230, 170);
    this.banner('What a lovely feast!', '#fff2cf');
    // whatever is still dark lights up now: everybody gets a festive street
    const p = this.torchAt(), rest = this.lights.length - this.lit;
    for (let i = 0; i < rest; i++) this.time.delayedCall(i * 140, () => this.lightNext(p.x, p.y));
    this.time.delayedCall(2300 + rest * 140, () => this.showEnd());
  }

  showEnd() {
    document.querySelectorAll('[data-slot="hud"]').forEach((n) => n.remove());
    store.addRound('present', this.score);
    session.add('present', 'Christmas Present', this.score, this.answers, this.gold);
    const again = () => { clearUI(); this.scene.restart(); };
    const results = () => showResults({
      title: 'Christmas Present', score: this.score, best: this.prevBest,       onAgain: again, onMenu: () => this.toMenu(),
      onNext: () => { clearUI(); this.scene.start('Future'); }, nextLabel: 'NEXT: MEMORY RUSH',
    });
    results();
  }

  // ---------------------------------------------------------------- loop
  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    this.world.update(dt, 0);
    // the jolly ghost sways above the rooftops
    this.ghost.setTexture('hp' + (Math.floor(time / 150) % GHOST_FRAMES));
    this.toss = Math.max(0, this.toss - dt * 3);                     // a swing of the torch throws a word
    this.ghost.y = 352 + Math.sin(time / 500) * 5 - Math.sin(this.toss * Math.PI) * 10;
    this.ghost.rotation = Math.sin(time / 900) * 0.04 - Math.sin(this.toss * Math.PI) * 0.09;
    const torch = this.torchAt();
    this.torch.setPosition(torch.x, torch.y).setScale(1.7 + Math.sin(time / 110) * 0.15 + this.toss * 1.4);
    this.embers.setPosition(torch.x, torch.y);
    this.ghostGlow.setPosition(286, this.ghost.y - 92).setAlpha(0.26 + Math.sin(time / 300) * 0.05);
    this.scoreText.setText('SCORE ' + this.score);
    this.goldText.setText('x ' + this.goldShown);
    if (!this.running || this.paused) return;

    // ----- Scrooge moves -----
    const k = this.keys;
    this.dir = (this.holdR || k.right.isDown || k.d.isDown ? 1 : 0) - (this.holdL || k.left.isDown || k.a.isDown ? 1 : 0);
    let moved = 0;
    if (this.dir) {
      this.targetX = null; moved = this.dir * L2.MOVE * dt;
    } else if (this.targetX != null) {
      const d = this.targetX - this.px;
      moved = Math.abs(d) < 3 ? 0 : Math.sign(d) * Math.min(Math.abs(d), L2.DRAG * dt);
    }
    this.px = Phaser.Math.Clamp(this.px + moved, 24, 336);
    this.moving = Math.abs(moved) > 0.2;
    if (moved) this.facing = Math.sign(moved);
    this.player.x = this.px; this.shadow.x = this.px; this.player.y = FEET + 2;
    this.player.setFlipX(this.facing < 0);
    this.player.setTexture(this.moving ? 'hs' + (Math.floor(time / 80) % RUN_FRAMES) : 'hs_i');

    // ----- challenge flow -----
    if (this.phase === 'wait' || this.phase === 'between') {
      this.timer -= dt;
      if (this.timer <= 0) { if (this.idx + 1 === L2.COINS_AFTER && !this.coinsDone) this.startCoins(); else this.nextChallenge(); }
    } else if (this.phase === 'coins') {
      this.updateCoins(dt, time);
    } else if (this.phase === 'read') {
      this.timer -= dt;
      this.readBar.width = Math.max(0, 312 * (this.timer / this.readTotal));
      if (this.timer <= 0) { this.readBar.setAlpha(0); this.phase = 'rain'; }
    } else if (this.phase === 'rain') {
      this.cur.t += dt;
      while (this.spawnQ.length && this.spawnQ[0].at <= this.cur.t) this.falling.push(this.makeWord(this.spawnQ.shift()));
      for (const wd of [...this.falling]) {
        if (wd.fly < 1) {                                            // still flying out of the torch
          wd.fly = Math.min(1, wd.fly + dt / L2.TOSS);
          const e = 1 - (1 - wd.fly) ** 2;
          wd.c.setPosition(Phaser.Math.Linear(wd.from.x, wd.x, e), Phaser.Math.Linear(wd.from.y, wd.y, e) - Math.sin(wd.fly * Math.PI) * 14).setScale(0.2 + 0.8 * e);
          continue;
        }
        wd.y += this.speed * dt;
        wd.c.y = wd.y; wd.c.x = wd.x + Math.sin(time / 420 + wd.ph) * 6;
        wd.c.rotation = Math.sin(time / 500 + wd.ph) * 0.07;
        // caught: word reaches Scrooge's head/hands
        if (wd.y > FEET - 62 && wd.y < FEET - 10 && Math.abs(wd.c.x - this.px) < wd.w / 2 + 12) { this.onCatch(wd); continue; }
        if (wd.y > FEET + 4) {
          this.falling = this.falling.filter((f) => f !== wd);
          wd.c.destroy();
          if (wd.ok) { this.onMiss(wd); break; }
        }
      }
    }
  }
}
