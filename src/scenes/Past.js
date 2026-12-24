import Phaser from 'phaser';
import { setupCam, roundButton, txt, pop, bubble, NUM_FONT } from '../ui.js';
import { HD_SCALE, RUN_FRAMES, GHOST_FRAMES } from '../art-hd.js';
import { buildWorld } from '../world.js';
import { W, GROUND_Y, PLAYER_X, L1 } from '../config.js';
import { wordsForRound1 } from '../words.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';
import { h, PAUSE_ICON, clearUI, root } from '../ui/dom.js';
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
const HOUSES = L1.SCROLL * 0.45;            // px/s the houses move
const rand = (a, b) => a + Math.random() * (b - a);
const GRUMBLES = ['Humbug!', 'Humbug!', 'Bah! Humbug!', 'Bah!'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];


export default class Past extends Phaser.Scene {
  constructor() { super('Past'); }

  create() {
    setupCam(this);
    clearUI();
    this.world = buildWorld(this);
    // Evie's shop passes by once: it is in the middle of the screen halfway through the round
    this.shop = this.add.container(W / 2 + (L1.RUN_SECONDS / 2) * HOUSES, GROUND_Y + 2, [this.add.image(0, 0, 'shop').setOrigin(0.5, 1), txt(this, 0, -67, "EVIE'S BOOK CLUB", 11, '#ffe27a', { ox: 0.5, oy: 0.5, st: 0 })]).setDepth(2.5);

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
    this.qWords = wordsForRound1(L1.QMARK_AT.length);
    this.qmarks = []; this.qmIdx = 0;
    this.grumbleT = L1.GRUMBLE_FIRST; this.grumbleBubble = null;
    this.lunge = null; this.lungeIdx = 0; this.caughtBusy = false; this.qIndex = 0; this.answers = [];
    this.prevBest = store.bestOf('past');

    // ----- sprites -----
    this.ghostGlow = this.add.image(0, 0, 'glowBlue').setScale(5).setAlpha(0.38).setDepth(8).setBlendMode(1);
    this.ghost = this.add.sprite(0, 0, 'hg0').setOrigin(0.58, 1).setScale(HD_SCALE).setDepth(9).setAlpha(0.95);
    this.wisps = this.add.particles(0, 0, 'wisp_hd', {
      x: { min: -22, max: 8 }, y: { min: -70, max: -6 }, lifespan: 900, speedX: { min: -70, max: -25 }, speedY: { min: -14, max: 14 },
      scale: { start: 1.1, end: 0.2 }, alpha: { start: 0.55, end: 0 }, frequency: 70, blendMode: 'ADD',
    }).setDepth(8);
    this.shadow = this.add.image(PLAYER_X, FEET + 1, 'shadow_hd').setDepth(7);
    this.player = this.add.sprite(PLAYER_X, FEET, 'hs0').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(10);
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
    this.scoreText = txt(this, 12, 10, 'SCORE 0', 18, '#f0cf6a', { font: NUM_FONT }).setDepth(50);
    this.add.image(18, 40, 'coin').setScale(1.8).setDepth(50);
    this.coinText = txt(this, 32, 32, 'x 3', 17, '#f3e6c4', { font: NUM_FONT }).setDepth(50);
    this.add.rectangle(12, 66, 160, 7, 0x000000, 0.45).setOrigin(0, 0.5).setDepth(50);
    this.progress = this.add.rectangle(12, 66, 1, 7, 0xd4a72c).setOrigin(0, 0.5).setDepth(51);
    txt(this, 178, 66, 'DAWN', 13, '#e2e7ff', { oy: 0.5 }).setDepth(50);
    this.add.rectangle(12, 82, 160, 7, 0x000000, 0.45).setOrigin(0, 0.5).setDepth(50);
    this.dangerBar = this.add.rectangle(12, 82, 1, 7, 0x9fd0ff).setOrigin(0, 0.5).setDepth(51);
    txt(this, 178, 82, 'GHOST', 13, '#e2e7ff', { oy: 0.5 }).setDepth(50);
  }

  buildControls() {
    const label = (s) => txt(this, 0, 17, s, 13, '#f3e6c4', { ox: 0.5, oy: 0.5 });
    const up = this.add.graphics();                                   // an arrow up
    up.fillStyle(0xf3e6c4, 1); up.fillTriangle(0, -25, -13, -9, 13, -9); up.fillRect(-5, -10, 10, 11);
    this.btnThrow = roundButton(this, 60, 572, 40, 0x24614a, 0x0f2a20, [this.add.image(0, -10, 'coin').setScale(2.6), label('THROW')]);
    this.btnJump = roundButton(this, 300, 572, 40, 0x7d2035, 0x3d0f1b, [up, label('JUMP')]);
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
    const b = h('button', 'hud-btn', PAUSE_ICON);
    b.type = 'button';
    b.dataset.slot = 'hud';
    b.setAttribute('aria-label', 'Pause');
    b.addEventListener('click', () => {
      if (!this.running || this.paused) return;
      this.paused = true;
      pauseGame(this, { onResume: () => { this.paused = false; }, onMenu: () => this.toMenu(), onSkip: () => this.skip(), skipLabel: 'SKIP ROUND' });
    });
    root().appendChild(b);
  }

  toMenu() { clearUI(); this.scene.start('Menu'); }
  skip() { clearUI(); this.scene.start('Present'); }          // from the pause menu: no points for this round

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
    if (this.gap > L1.THROW_RANGE) { sfx.play('soft'); pop(this, PLAYER_X, this.py - 60, 'Too far!', '#c8d0ff'); return; }
    this.coins -= 1; this.addScore(L1.SCORE_THROW);
    store.coin('spend');
    const s = this.add.image(PLAYER_X - 6, this.py - 28, 'coin').setScale(1.8).setDepth(12);
    this.shots.push(s);
    sfx.play('throw');
  }

  // Scrooge grumbles on the run, but never when the bubble could hide a question block or a lunge.
  grumble(dt) {
    if (this.grumbleBubble?.active) this.grumbleBubble.y = this.py - 68;      // the bubble jumps with him
    this.grumbleT -= dt;
    if (this.grumbleT > 0) return;
    const next = this.lungeIdx < L1.QUESTION_AT.length ? L1.QUESTION_AT[this.lungeIdx] * L1.RUN_SECONDS - this.runT : 99;
    if (this.lunge || this.caughtBusy || this.inv > 0 || next < 1.6 || L1.RUN_SECONDS - this.runT < 2 || this.qmarks.some((q) => q.x > 60 && q.x < 370)) return;
    this.grumbleBubble = bubble(this, PLAYER_X, this.py - 68, pick(GRUMBLES), 1000, { w: 130, size: 14 });
    this.grumbleT = rand(...L1.GRUMBLE_EVERY);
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

  nextWord() { const w = this.qWords[this.qIndex % this.qWords.length]; this.qIndex += 1; return w; }

  // A floating question-mark block: jump into it and a word question pops up (a kind one: no punishment).
  spawnQmark() {
    const x = W + 40, y = FEET - L1.QMARK_Y;
    const glow = this.add.image(x, y, 'glow').setScale(1.6).setAlpha(0.55).setDepth(6).setBlendMode(1);
    const spr = this.add.image(x, y, 'qbox').setScale(2.6).setDepth(7);
    this.qmarks.push({ spr, glow, x, y, ph: Math.random() * 6 });
    this.nextSpawn = Math.max(this.nextSpawn, this.dist + 120);
  }

  async onQmark(q) {
    if (this.paused || this.lunge || this.caughtBusy) return false;
    const word = this.nextWord();
    this.paused = true;
    sfx.play('jingle'); this.sparks(q.x, q.y, 10);
    this.cameras.main.flash(160, 255, 235, 160);
    this.time.delayedCall(450, async () => {
      const { correct } = await askMeaning(word, { label: 'A QUESTION BLOCK! WHAT DOES THIS WORD MEAN?' });
      this.answers.push({ form: word.form, correct });
      if (correct) {
        this.addScore(L1.SCORE_QMARK); this.coins += L1.COINS_QMARK;
        pop(this, PLAYER_X, this.py - 70, `+${L1.SCORE_QMARK}  +${L1.COINS_QMARK} coins`, '#ffe27a', { font: NUM_FONT });
      }
      this.inv = Math.max(this.inv, 1.2);
      this.paused = false;
    });
    return true;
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

  // The ghost pulls back, then rushes in. Escape: be in the air when it arrives, or hit it with a coin.
  startLunge() {
    this.lunge = { t: 0, cue: false }; this.lungeIdx += 1; this.inv = 0;
    sfx.play('ghost');
    this.cameras.main.flash(200, 120, 160, 255);
    const t = txt(this, 180, 240, 'The ghost is lunging!', 19, '#ff9a9a', { ox: 0.5, oy: 0.5 }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, y: 224, delay: 900, duration: 500, onComplete: () => t.destroy() });
  }

  onDodge() {
    this.lunge = null; this.gap = L1.AFTER_DODGE; this.inv = Math.max(this.inv, 0.6);
    this.addScore(L1.SCORE_DODGE);
    sfx.play('whoosh'); this.sparks(PLAYER_X, this.py - 10, 8);
    pop(this, PLAYER_X + 20, this.py - 70, `Missed me! +${L1.SCORE_DODGE}`, '#9be29b', { font: NUM_FONT });
  }

  // The ghost has Scrooge: no question, he just drops some coins and the chase goes on.
  onCaught() {
    if (this.caughtBusy) return;
    this.caughtBusy = true; this.lunge = null; this.caught += 1;
    sfx.play('boo');
    this.cameras.main.flash(250, 160, 190, 255);
    this.cameras.main.shake(220, 0.006);
    const lost = Math.min(this.coins, L1.COINS_LOST);
    this.coins -= lost;
    for (let i = 0; i < lost; i++) store.coin('spend');
    const label = lost ? `Got you!  -${lost} coin${lost > 1 ? 's' : ''}` : 'Got you!';
    const t = txt(this, 180, 250, label, 24, '#ff9a9a', { ox: 0.5, oy: 0.5 }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, y: 226, delay: 700, duration: 500, onComplete: () => t.destroy() });
    for (let i = 0; i < lost; i++) {          // coins scatter out of his pockets
      const c = this.add.image(PLAYER_X, this.py - 30, 'coin').setScale(1.8).setDepth(70);
      this.tweens.add({ targets: c, x: PLAYER_X + Phaser.Math.Between(-60, 20), y: this.py - Phaser.Math.Between(60, 110), alpha: 0, duration: 700, ease: 'Cubic.easeOut', onComplete: () => c.destroy() });
    }
    this.gap = L1.CAUGHT_RESET; this.inv = 2.0; this.stun = 0;
    this.time.delayedCall(500, () => { this.caughtBusy = false; });
  }

  finish() {
    this.running = false;
    this.addScore(L1.SCORE_FINISH);
    sfx.play('win');
    this.cameras.main.flash(600, 255, 230, 160);
    this.wisps.stop();
    this.tweens.add({ targets: [this.ghost, this.ghostGlow], alpha: 0, duration: 1200 });
    const t = txt(this, 180, 240, 'The ghost fades away\nat first light...', 20, '#ffe9a0', { ox: 0.5, oy: 0.5, align: 'center' }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, delay: 1800, duration: 500 });
    this.time.delayedCall(2300, () => this.showEnd());
  }

  showEnd() {
    document.querySelectorAll('[data-slot="hud"]').forEach((n) => n.remove());
    store.addRound('past', this.score);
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
    this.shop.x -= HOUSES * dt;
    if (this.inv > 0) this.inv -= dt;

    this.grumble(dt);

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
        sfx.play('coin'); this.sparks(c.x, c.y, 4); pop(this, c.x, c.y - 12, `+${L1.SCORE_COIN}`, '#ffe27a', { font: NUM_FONT });
        c.spr.destroy(); return false;
      }
      return true;
    });

    // question blocks
    if (this.qmIdx < L1.QMARK_AT.length && this.runT / L1.RUN_SECONDS >= L1.QMARK_AT[this.qmIdx] - 2.1 / L1.RUN_SECONDS) { this.qmIdx += 1; this.spawnQmark(); }
    this.qmarks = this.qmarks.filter((q) => {
      q.x -= L1.SCROLL * dt; q.spr.x = q.x; q.glow.x = q.x;
      q.spr.y = q.y + Math.sin(time / 260 + q.ph) * 3; q.glow.y = q.spr.y;
      q.glow.setAlpha(0.45 + Math.sin(time / 150) * 0.15);
      if (q.x < -30) { q.spr.destroy(); q.glow.destroy(); return false; }
      if (!this.paused && !this.lunge && !this.caughtBusy && Math.abs(q.x - PLAYER_X) < 20 && Math.abs(q.spr.y - (this.py - 22)) < 28) {
        q.spr.destroy(); q.glow.destroy(); this.onQmark(q); return false;
      }
      return true;
    });

    // ghost
    if (this.lunge) {
      this.lunge.t += dt; this.stun = 0;
      if (this.lunge.t < L1.LUNGE_WINDUP) this.gap += Math.max(0, L1.LUNGE_FROM - this.gap) * Math.min(1, dt * 10);
      else this.gap = Math.max(L1.CAUGHT_GAP - 2, this.gap - L1.LUNGE_RATE * dt);
      if (!this.lunge.cue && this.lunge.t >= L1.LUNGE_WINDUP && this.gap <= L1.LUNGE_CUE) { this.lunge.cue = true; pop(this, PLAYER_X + 30, FEET - 84, 'JUMP!', '#ffe27a').setFontSize(24); }
    }
    else if (this.stun > 0) { this.stun -= dt; this.gap += 16 * dt; } else { this.gap -= L1.GAP_CLOSING * dt; }
    this.gap = Math.min(this.gap, L1.GAP_MAX);
    if (this.gap <= L1.CAUGHT_GAP && (this.inv <= 0 || this.lunge)) {
      if (this.lunge && this.py < FEET - L1.DODGE_HEIGHT) this.onDodge(); else this.onCaught();
    }

    // thrown coins
    const gx = PLAYER_X - this.gap;
    this.shots = this.shots.filter((s) => {
      s.x -= 400 * dt; s.rotation -= 14 * dt;
      if (s.x <= gx + 18) {
        this.gap = Math.min(L1.GAP_MAX, this.gap + L1.GAP_COIN_THROW); this.stun = L1.GHOST_STUN_S;
        this.lunge = null;                     // a coin also breaks a lunge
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
      if (!this.onGround) this.player.setTexture('hs_j');
      else if (this.inv > 0.4 && this.inv < 1.0) this.player.setTexture('hs_h');
      else this.player.setTexture('hs' + (Math.floor(time / 80) % RUN_FRAMES));
      this.player.alpha = this.inv > 0 && Math.floor(time / 90) % 2 ? 0.45 : 1;
    }
    this.player.y = this.py + 2;
    const air = Math.min(1, (FEET - this.py) / 70);
    this.shadow.setScale(1 - air * 0.45).setAlpha(1 - air * 0.6);

    // ghost floats behind, bobbing
    const gx = PLAYER_X - this.gap;
    this.ghost.setTexture('hg' + (Math.floor(time / 130) % GHOST_FRAMES));
    this.ghost.x = gx;
    this.ghost.y = FEET - 2 + Math.sin(time / 260) * 5;
    this.wisps.setPosition(gx, this.ghost.y);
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
