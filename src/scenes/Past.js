import Phaser from 'phaser';
import { setupCam, txt, pop } from '../ui.js';
import { buildWorld } from '../world.js';
import { W, GROUND_Y, PLAYER_X, L1 } from '../config.js';
import { chooseWords } from '../words.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';
import { h, clearUI, root } from '../ui/dom.js';
import { askMeaning } from '../ui/question.js';
import { showInstructions, showResults } from '../ui/menus.js';
import { pauseGame } from '../ui/pause.js';
import { session } from '../session.js';

const FEET = GROUND_Y + 6;
const OBSTACLES = {
  crate: { w: 28, h: 28, scale: 2 },
  barrel: { w: 24, h: 24, scale: 2 },
  drift: { w: 40, h: 16, scale: 2.5 },
};
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];


export default class Past extends Phaser.Scene {
  constructor() { super('Past'); }

  create() {
    setupCam(this);
    clearUI();
    this.world = buildWorld(this);

    // ----- state -----
    this.running = false;
    this.paused = false;
    this.runT = 0;
    this.dist = 0;
    this.nextSpawn = 220;
    this.py = FEET; this.vy = 0; this.onGround = true;
    this.gap = L1.GAP_START; this.stun = 0; this.inv = 0;
    this.coins = L1.START_COINS; this.score = 0; this.caught = 0;
    this.obstacles = []; this.pickups = []; this.shots = [];
    this.qWords = chooseWords(L1.QUESTIONS + L1.EXTRA_QUESTIONS);
    this.lunge = null; this.lungeIdx = 0; this.caughtBusy = false; this.qIndex = 0; this.answers = [];
    this.prevBest = store.data.best;

    // ----- sprites -----
    this.ghostGlow = this.add.image(0, 0, 'glowBlue').setScale(5).setAlpha(0.6).setDepth(8).setBlendMode(1);
    this.ghost = this.add.sprite(0, 0, 'gp0').setOrigin(0.5, 1).setScale(3.4).setDepth(9).setAlpha(0.92);
    this.player = this.add.sprite(PLAYER_X, FEET, 'sc0').setOrigin(0.5, 1).setScale(3).setDepth(10);
    this.danger = this.add.rectangle(180, 320, 360, 640, 0xa01030, 0).setDepth(40);

    this.buildHud();
    this.buildControls();
    this.buildPauseButton();


    showInstructions({
      kicker: 'ROUND 1',
      title: 'The Chase',
      onGo: () => { this.running = true; },
    });
  }

  // ---------------------------------------------------------------- HUD
  buildHud() {
    this.scoreText = txt(this, 12, 10, 'SCORE 0', 16, '#f0cf6a').setDepth(50);
    this.add.image(18, 40, 'coin').setScale(1.8).setDepth(50);
    this.coinText = txt(this, 32, 32, 'x 3', 15, '#f3e6c4').setDepth(50);
    this.add.rectangle(12, 66, 160, 7, 0x000000, 0.45).setOrigin(0, 0.5).setDepth(50);
    this.progress = this.add.rectangle(12, 66, 1, 7, 0xd4a72c).setOrigin(0, 0.5).setDepth(51);
    txt(this, 178, 66, 'DAWN', 10, '#c8d0ff', { oy: 0.5, st: 2 }).setDepth(50);
    this.add.rectangle(12, 82, 160, 7, 0x000000, 0.45).setOrigin(0, 0.5).setDepth(50);
    this.dangerBar = this.add.rectangle(12, 82, 1, 7, 0x9fd0ff).setOrigin(0, 0.5).setDepth(51);
    txt(this, 178, 82, 'GHOST', 10, '#c8d0ff', { oy: 0.5, st: 2 }).setDepth(50);
  }

  buildControls() {
    const mk = (x, y, label, hint, color) => {
      const c = this.add.container(x, y).setDepth(60);
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.35); g.fillCircle(2, 4, 40);
      g.fillStyle(color, 0.95); g.fillCircle(0, 0, 40);
      g.lineStyle(3, 0xd4a72c, 1); g.strokeCircle(0, 0, 40);
      const t = txt(this, 0, -6, label, 15, '#f3e6c4', { ox: 0.5, oy: 0.5 });
      const k = txt(this, 0, 14, hint, 10, '#f0cf6a', { ox: 0.5, oy: 0.5, st: 2 });
      c.add([g, t, k]);
      return c;
    };
    this.btnThrow = mk(64, 566, 'THROW', 'X', 0x1f4d3a);
    this.btnJump = mk(296, 566, 'JUMP', 'SPACE', 0x6b1a2b);
    // large touch zones: left side throws, right side jumps
    const zoneThrow = this.add.zone(0, 250, 140, 390).setOrigin(0, 0).setInteractive().setDepth(55);
    const zoneJump = this.add.zone(140, 250, 220, 390).setOrigin(0, 0).setInteractive().setDepth(55);
    zoneThrow.on('pointerdown', () => this.throwCoin());
    zoneJump.on('pointerdown', () => this.jump());
    const kb = this.input.keyboard;
    ['SPACE', 'UP', 'W'].forEach((k) => kb.on(`keydown-${k}`, () => this.jump()));
    ['X', 'F', 'DOWN'].forEach((k) => kb.on(`keydown-${k}`, () => this.throwCoin()));
  }

  buildPauseButton() {
    const b = h('button', 'hud-btn', '&#10074;&#10074;');
    b.type = 'button';
    b.dataset.slot = 'hud';
    b.setAttribute('aria-label', 'Pause');
    b.addEventListener('click', () => {
      if (!this.running || this.paused) return;
      this.paused = true;
      pauseGame(this, { onResume: () => { this.paused = false; }, onMenu: () => this.toMenu() });
    });
    root().appendChild(b);
  }

  toMenu() { clearUI(); this.scene.start('Menu'); }

  press(btn) {
    this.tweens.add({ targets: btn, scale: 0.88, duration: 70, yoyo: true });
  }

  // ---------------------------------------------------------------- actions
  jump() {
    if (!this.running || this.paused || !this.onGround) return;
    this.vy = -L1.JUMP_V; this.onGround = false;
    sfx.play('jump'); this.press(this.btnJump);
  }

  throwCoin() {
    if (!this.running || this.paused) return;
    this.press(this.btnThrow);
    if (this.coins <= 0) { sfx.play('soft'); pop(this, PLAYER_X, this.py - 60, 'No coins!', '#ffb0b0'); return; }
    if (this.lunge) { sfx.play('soft'); pop(this, PLAYER_X, this.py - 60, 'Too fast!', '#ffb0b0'); return; }
    if (this.gap > L1.THROW_RANGE) { sfx.play('soft'); pop(this, PLAYER_X, this.py - 60, 'Too far!', '#c8d0ff'); return; }
    this.coins -= 1; this.addScore(L1.SCORE_THROW);
    store.coin('spend');
    const s = this.add.image(PLAYER_X - 6, this.py - 28, 'coin').setScale(1.8).setDepth(12);
    this.shots.push(s);
    sfx.play('throw');
  }

  addScore(n) { this.score = Math.max(0, this.score + n); }

  sparks(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      const s = this.add.image(x, y, 'spark').setScale(1.6).setDepth(70);
      this.tweens.add({ targets: s, x: x + Phaser.Math.Between(-30, 30), y: y + Phaser.Math.Between(-30, 20), alpha: 0, duration: 450, onComplete: () => s.destroy() });
    }
  }

  // ---------------------------------------------------------------- spawning
  spawnPattern() {
    const x0 = W + 50;
    const type = pick(['crate', 'barrel', 'drift', 'crate']);
    const o = OBSTACLES[type];
    const spr = this.add.image(x0, FEET + 2, type).setOrigin(0.5, 1).setScale(o.scale).setDepth(6);
    this.obstacles.push({ spr, x: x0, w: o.w, h: o.h });
    // arc of coins over the obstacle
    const arc = [[-34, 26], [0, 58], [34, 26]];
    if (Math.random() < 0.55) arc.forEach(([dx, dy]) => this.addCoin(x0 + dx, FEET - 6 - dy));
    // sometimes a low line of coins before it
    if (Math.random() < 0.2) for (let i = 0; i < 4; i++) this.addCoin(x0 - 130 - i * 26, FEET - 22);
  }

  addCoin(x, y) {
    const spr = this.add.image(x, y, 'coin').setScale(1.8).setDepth(7);
    this.pickups.push({ spr, x, y, ph: Math.random() * 6 });
  }

  // ---------------------------------------------------------------- events
  onHit() {
    if (this.inv > 0) return;
    this.inv = 1.0; sfx.play('hit');
    this.gap -= L1.GAP_HIT;
    pop(this, PLAYER_X, this.py - 80, 'Ouch!', '#ffb0b0');
    this.cameras.main.shake(140, 0.004);
    if (this.gap <= L1.CAUGHT_GAP) this.onCaught();
  }

  startLunge() {
    this.lunge = { t: 0 }; this.lungeIdx += 1; this.inv = 0;
    sfx.play('ghost');
    this.cameras.main.flash(200, 120, 160, 255);
    const t = txt(this, 180, 240, 'The ghost is lunging!', 19, '#ff9a9a', { ox: 0.5, oy: 0.5 }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, y: 224, delay: 900, duration: 500, onComplete: () => t.destroy() });
  }

  // The ghost has Scrooge: the chase stops and a word question decides how far he gets pushed back.
  onCaught() {
    if (this.caughtBusy) return;
    this.caughtBusy = true; this.lunge = null; this.caught += 1;
    sfx.play('boo');
    this.cameras.main.flash(250, 160, 190, 255);
    const word = this.qWords[this.qIndex];
    if (!word) {                           // no words left: the old gentle penalty
      this.addScore(L1.SCORE_CAUGHT); this.gap = L1.CAUGHT_RESET; this.inv = 2.0; this.caughtBusy = false;
      return;
    }
    this.qIndex += 1; this.paused = true;
    const t = txt(this, 180, 250, 'Got you!', 26, '#c8e0ff', { ox: 0.5, oy: 0.5 }).setDepth(90);
    this.time.delayedCall(650, async () => {
      t.destroy();
      const { correct } = await askMeaning(word, { label: 'THE GHOST CAUGHT YOU! WHAT DOES THIS WORD MEAN?' });
      this.answers.push({ form: word.form, correct });
      if (correct) {
        this.addScore(L1.SCORE_CORRECT);
        this.gap = L1.AFTER_RIGHT;
        pop(this, PLAYER_X, this.py - 70, `+${L1.SCORE_CORRECT}`, '#9be29b');
        this.cameras.main.flash(200, 255, 235, 160);
      } else {
        this.gap = L1.AFTER_WRONG;
      }
      this.inv = 2.2; this.stun = 0;
      this.paused = false; this.caughtBusy = false;
    });
  }

  finish() {
    this.running = false;
    this.addScore(L1.SCORE_FINISH);
    sfx.play('win');
    this.cameras.main.flash(600, 255, 230, 160);
    this.tweens.add({ targets: [this.ghost, this.ghostGlow], alpha: 0, duration: 1200 });
    const t = txt(this, 180, 240, 'The ghost fades away\nat first light...', 20, '#ffe9a0', { ox: 0.5, oy: 0.5, align: 'center' }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, delay: 1800, duration: 500 });
    this.time.delayedCall(2300, () => this.showEnd());
  }

  showEnd() {
    document.querySelectorAll('[data-slot="hud"]').forEach((n) => n.remove());
    store.addScore(this.score);
    session.add('past', 'Christmas Past', this.score, this.answers, this.coins);
    const again = () => { clearUI(); this.scene.restart(); };
    const menu = () => this.toMenu();
    const results = () => showResults({
      title: 'Christmas Past', score: this.score, best: this.prevBest,       onAgain: again, onMenu: menu,
      onNext: () => { clearUI(); this.scene.start('Present'); }, nextLabel: 'NEXT: WORD RAIN',
    });
    results();
  }

  // ---------------------------------------------------------------- loop
  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    this.animate(time);
    if (!this.running || this.paused) return;

    this.runT += dt;
    this.dist += L1.SCROLL * dt;
    this.world.update(dt, L1.SCROLL);
    if (this.inv > 0) this.inv -= dt;

    // player physics
    this.vy += L1.GRAVITY * dt;
    this.py += this.vy * dt;
    if (this.py >= FEET) { if (!this.onGround) sfx.play('land'); this.py = FEET; this.vy = 0; this.onGround = true; }

    // spawn
    if (this.dist >= this.nextSpawn) { this.spawnPattern(); this.nextSpawn = this.dist + rand(260, 400); }

    // obstacles / coins move + collisions
    const pl = PLAYER_X - 8, pr = PLAYER_X + 8, pt = this.py - 44, pb = this.py;
    this.obstacles = this.obstacles.filter((o) => {
      o.x -= L1.SCROLL * dt; o.spr.x = o.x;
      if (o.x < -50) { o.spr.destroy(); return false; }
      if (pr > o.x - o.w / 2 + 3 && pl < o.x + o.w / 2 - 3 && pb > FEET - o.h + 4 && pt < FEET) this.onHit();
      return true;
    });
    this.pickups = this.pickups.filter((c) => {
      c.x -= L1.SCROLL * dt; c.spr.x = c.x;
      c.spr.scaleX = 1.8 * Math.abs(Math.cos(time / 180 + c.ph)) + 0.25;
      if (c.x < -20) { c.spr.destroy(); return false; }
      if (Math.abs(c.x - PLAYER_X) < 18 && Math.abs(c.y - (this.py - 22)) < 28) {
        this.coins += 1; this.addScore(L1.SCORE_COIN); store.coin('collect');
        sfx.play('coin'); this.sparks(c.x, c.y, 4); pop(this, c.x, c.y - 12, '+10', '#ffe27a');
        c.spr.destroy(); return false;
      }
      return true;
    });

    // ghost
    if (this.lunge) { this.lunge.t += dt; this.stun = 0; this.gap = Math.max(L1.CAUGHT_GAP - 2, this.gap - L1.LUNGE_RATE * dt); }
    else if (this.stun > 0) { this.stun -= dt; this.gap += 16 * dt; } else { this.gap -= L1.GAP_CLOSING * dt; }
    this.gap = Math.min(this.gap, L1.GAP_MAX);
    if (this.gap <= L1.CAUGHT_GAP && (this.inv <= 0 || this.lunge)) this.onCaught();

    // thrown coins
    const gx = PLAYER_X - this.gap;
    this.shots = this.shots.filter((s) => {
      s.x -= 400 * dt; s.rotation -= 14 * dt;
      if (s.x <= gx + 18) {
        this.gap = Math.min(L1.GAP_MAX, this.gap + L1.GAP_COIN_THROW); this.stun = L1.GHOST_STUN_S;
        sfx.play('zap'); this.sparks(gx + 14, FEET - 46, 8); pop(this, gx + 24, FEET - 90, 'Zap!', '#bfe0ff');
        s.destroy(); return false;
      }
      return true;
    });

    // questions + end
    if (!this.lunge && this.lungeIdx < L1.QUESTION_AT.length && this.runT / L1.RUN_SECONDS >= L1.QUESTION_AT[this.lungeIdx]) this.startLunge();
    if (this.runT >= L1.RUN_SECONDS) this.finish();
  }

  animate(time) {
    // runner pose
    if (this.running && !this.paused) {
      if (!this.onGround) this.player.setTexture('sc_j');
      else if (this.inv > 0.4 && this.inv < 1.0) this.player.setTexture('sc_h');
      else this.player.setTexture('sc' + (Math.floor(time / 100) % 4));
      this.player.alpha = this.inv > 0 && Math.floor(time / 90) % 2 ? 0.45 : 1;
    }
    this.player.y = this.py + 2;

    // ghost floats behind, bobbing
    const gx = PLAYER_X - this.gap;
    this.ghost.setTexture('gp' + (Math.floor(time / 220) % 2));
    this.ghost.x = gx;
    this.ghost.y = FEET - 2 + Math.sin(time / 260) * 5;
    this.ghostGlow.setPosition(gx + 4, this.ghost.y - 52);
    this.ghostGlow.setScale(5 + Math.sin(time / 150) * 0.2);

    this.scoreText.setText('SCORE ' + this.score);
    this.coinText.setText('x ' + this.coins);
    this.progress.width = Math.max(1, 160 * Math.min(1, this.runT / L1.RUN_SECONDS));
    const closeness = Phaser.Math.Clamp(1 - (this.gap - L1.CAUGHT_GAP) / (L1.GAP_MAX - L1.CAUGHT_GAP), 0, 1);
    this.dangerBar.width = Math.max(1, 160 * closeness);
    this.dangerBar.fillColor = closeness > 0.7 ? 0xff6a6a : closeness > 0.4 ? 0xffc46a : 0x9fd0ff;
    this.danger.setAlpha(closeness > 0.75 ? 0.12 + Math.sin(time / 90) * 0.05 : 0);
  }
}
