import Phaser from 'phaser';
import { setupCam, txt, pop, NUM_FONT } from '../ui.js';
import { HD_SCALE, RUN_FRAMES, GHOST_FRAMES } from '../art-hd.js';
import { buildWorld } from '../world.js';
import { GROUND_Y, L2 } from '../config.js';
import { wordsForRound2, distractors } from '../words.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';
import { h, clearUI, root } from '../ui/dom.js';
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

    // ----- state -----
    this.running = false; this.paused = false;
    this.px = 180; this.targetX = null; this.facing = 1; this.moving = false;
    this.score = 0; this.answers = []; this.gold = 0; this.goldShown = 0;
    this.words = wordsForRound2(L2.CHALLENGES); this.idx = -1;
    this.falling = []; this.phase = 'wait'; this.timer = L2.FIRST_DELAY; this.spawnQ = [];
    this.cur = null; this.wrongHit = false;
    this.prevBest = store.bestOf('present');
    this.dir = 0;

    // ----- sprites -----
    this.ghost = this.add.sprite(290, 352, 'hp0').setOrigin(0.5, 1).setScale(2).setDepth(1.6);   // a giant standing behind the houses
    this.ghostGlow = this.add.image(290, 290, 'glow').setScale(6).setAlpha(0.45).setDepth(1.5).setBlendMode(1);
    this.player = this.add.sprite(this.px, FEET, 'hs_i').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(10);
    this.shadow = this.add.image(this.px, FEET + 1, 'shadow_hd').setDepth(7);
    this.buildHud();
    this.buildControls();
    this.buildPauseButton();

    showInstructions({
      kicker: 'ROUND 2',
      title: 'Word Rain',
      onGo: () => { this.running = true; },
    });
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
    this.clueLabel = txt(this, 178, 68, 'FIND THE WORD THAT MEANS', 10, '#1f4d3a', { ox: 0.5, st: 0 }).setDepth(49).setAlpha(0);
    this.readBar = this.add.rectangle(22, 112, 312, 3, 0xd4a72c).setOrigin(0, 0.5).setDepth(49).setAlpha(0);
    this.clueText = txt(this, 178, 92, '', 13, '#3d0f1b', { ox: 0.5, oy: 0.5, st: 0, w: 310, align: 'center' }).setDepth(49).setAlpha(0);
  }

  buildControls() {
    const mk = (x, y, dirn) => {
      const g = this.add.graphics().setDepth(60).setPosition(x, y);
      g.fillStyle(0x000000, 0.3); g.fillCircle(2, 4, 38);
      g.fillStyle(0x6b1a2b, 0.92); g.fillCircle(0, 0, 38);
      g.lineStyle(3, 0xd4a72c, 1); g.strokeCircle(0, 0, 38);
      g.fillStyle(0xf3e6c4, 1); g.fillTriangle(dirn * 14, 0, -dirn * 10, -16, -dirn * 10, 16);
      return g;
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
    const b = h('button', 'hud-btn', '&#10074;&#10074;');
    b.type = 'button'; b.dataset.slot = 'hud'; b.setAttribute('aria-label', 'Pause');
    b.addEventListener('click', () => {
      if (!this.running || this.paused) return;
      this.paused = true;
      pauseGame(this, { onResume: () => { this.paused = false; }, onMenu: () => this.toMenu() });
    });
    root().appendChild(b);
  }

  toMenu() { clearUI(); this.scene.start('Menu'); }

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
    const c = this.add.container(spec.x, 128, [g, t]).setDepth(20);
    return { c, g, t, w, x: spec.x, y: 128, ph: Math.random() * 6, entry: spec.w, ok: spec.w === this.cur.entry };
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
    this.time.delayedCall(1800, () => this.showEnd());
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
    this.world.update(dt, 30);
    // the jolly ghost sways above the rooftops
    this.ghost.setTexture('hp' + (Math.floor(time / 150) % GHOST_FRAMES));
    this.ghost.y = 352 + Math.sin(time / 500) * 5;
    this.ghost.rotation = Math.sin(time / 900) * 0.04;
    this.ghostGlow.setPosition(286, this.ghost.y - 92).setAlpha(0.4 + Math.sin(time / 300) * 0.06);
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
      if (this.timer <= 0) this.nextChallenge();
    } else if (this.phase === 'read') {
      this.timer -= dt;
      this.readBar.width = Math.max(0, 312 * (this.timer / this.readTotal));
      if (this.timer <= 0) { this.readBar.setAlpha(0); this.phase = 'rain'; }
    } else if (this.phase === 'rain') {
      this.cur.t += dt;
      while (this.spawnQ.length && this.spawnQ[0].at <= this.cur.t) this.falling.push(this.makeWord(this.spawnQ.shift()));
      for (const wd of [...this.falling]) {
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
