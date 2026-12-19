import Phaser from 'phaser';
import { setupCam, txt, pop } from '../ui.js';
import { buildWorld } from '../world.js';
import { GROUND_Y, L3 } from '../config.js';
import { chooseForRecall, distractors } from '../words.js';
import { store } from '../storage.js';
import { sfx } from '../audio.js';
import { h, clearUI, root } from '../ui/dom.js';
import { showInstructions, showPause, showResults } from '../ui/menus.js';
import { showWordBook } from '../ui/wordbook.js';

const FEET = GROUND_Y + 6;
const SCROOGE_X = 64;
const GHOST_FAR = 400;
const GHOST_NEAR = 118;
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

export default class Future extends Phaser.Scene {
  constructor() { super('Future'); }

  create() {
    setupCam(this);
    clearUI();
    this.world = buildWorld(this, '_f');
    this.world.snow.setAlpha(0.5);

    // ----- state -----
    this.running = false; this.paused = false;
    this.words = chooseForRecall(L3.QUESTIONS); this.idx = -1;
    this.threat = L3.THREAT_START; this.shownThreat = this.threat;
    this.score = 0; this.answers = []; this.caught = 0;
    this.phase = 'wait'; this.timer = 0.8; this.total = 1; this.cur = null; this.opts = [];
    this.prevBest = store.data.best;

    // ----- sprites -----
    this.aura = this.add.image(0, 0, 'glowBlue').setScale(7).setAlpha(0.1).setDepth(7).setBlendMode(1);
    this.ghost = this.add.sprite(GHOST_FAR, FEET + 4, 'gf0').setOrigin(0.5, 1).setScale(5.2).setDepth(9);
    this.player = this.add.sprite(SCROOGE_X, FEET + 2, 'sc1').setOrigin(0.5, 1).setScale(3).setDepth(10);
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
    this.events.once('shutdown', () => { sfx.music(false); });

    showInstructions({
      kicker: 'LEVEL 3 · THE GHOST OF CHRISTMAS YET TO COME',
      title: 'Memory Rush',
      text: 'This silent ghost does not take coins. Read the meaning and <b>tap the right word</b> before time runs out. Right answers push it back. Take your time to breathe, it will not hurt you.',
      onGo: () => { this.running = true; sfx.music(true); sfx.play('rumble'); },
    });
  }

  buildHud() {
    this.scoreText = txt(this, 12, 8, 'SCORE 0', 16, '#c8d6ff', { stroke: '#02030a' }).setDepth(50);
    this.countText = txt(this, 12, 30, '', 12, '#9fb0d8', { stroke: '#02030a', st: 2 }).setDepth(50);
    this.panel = this.add.graphics().setDepth(48).setAlpha(0);
    this.panel.fillStyle(0x000000, 0.35); this.panel.fillRoundedRect(14, 62, 332, 70, 10);
    this.panel.fillStyle(0xdcd0b0, 1); this.panel.fillRoundedRect(12, 58, 332, 70, 10);
    this.panel.lineStyle(3, 0x7a8ab8, 1); this.panel.strokeRoundedRect(12, 58, 332, 70, 10);
    this.clueLabel = txt(this, 178, 66, 'WHICH WORD MEANS', 10, '#34406a', { ox: 0.5, st: 0 }).setDepth(49).setAlpha(0);
    this.clueText = txt(this, 178, 98, '', 13, '#1a1030', { ox: 0.5, oy: 0.5, st: 0, w: 310, align: 'center' }).setDepth(49).setAlpha(0);
    this.timeBar = this.add.rectangle(22, 122, 312, 4, 0x9fb0ff).setOrigin(0, 0.5).setDepth(49).setAlpha(0);
  }

  buildPauseButton() {
    const b = h('button', 'hud-btn', '&#10074;&#10074;');
    b.type = 'button'; b.dataset.slot = 'hud'; b.setAttribute('aria-label', 'Pause');
    b.addEventListener('click', () => {
      if (!this.running || this.paused) return;
      this.paused = true;
      showPause({ onResume: () => { this.paused = false; }, onMenu: () => this.toMenu() });
    });
    root().appendChild(b);
  }

  toMenu() { clearUI(); this.scene.start('Menu'); }

  // ---------------------------------------------------------------- questions
  nextQuestion() {
    this.idx += 1;
    if (this.idx >= this.words.length) return this.finish();
    const entry = this.words[this.idx];
    const n = L3.OPTIONS[this.idx];
    const list = shuffle([entry, ...distractors(entry, n - 1, true)]);
    this.cur = { entry, done: false };
    this.total = L3.TIME[this.idx]; this.timer = this.total;
    this.countText.setText(`${this.idx + 1} / ${L3.QUESTIONS}`);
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
    this.resolve(o.ok, o);
  }

  resolve(correct, picked) {
    if (this.cur.done) return;
    this.cur.done = true;
    this.phase = 'between'; this.pause = L3.PAUSE;
    const entry = this.cur.entry;
    this.answers.push({ form: entry.form, correct });
    store.answer(entry.word, correct, 'recall');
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
      pop(this, 180, 300, `+${L3.SCORE_RIGHT + bonus}`, '#9be29b');
      this.banner('You remembered it!', '#b6ffb0');
      this.cameras.main.flash(160, 190, 210, 255);
    } else {
      this.threat += L3.THREAT_WRONG;
      sfx.play('soft'); sfx.play('rumble');
      this.cameras.main.shake(160, 0.004);
      this.banner(picked ? 'Not quite. Good effort!' : "Time's up. Good effort!", '#ffe0a0');
      this.hint(entry);
    }
    if (this.threat >= 1) this.onCaught();
  }

  hint(entry) {
    const t = txt(this, 180, 332, `${entry.form}: ${entry.def}`, 13, '#fff2cf', { ox: 0.5, oy: 0, w: 300, align: 'center', st: 4 }).setDepth(90);
    this.tweens.add({ targets: t, alpha: 0, delay: L3.PAUSE * 1000 - 300, duration: 300, onComplete: () => t.destroy() });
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
    store.addScore(this.score);
    const again = () => { clearUI(); this.scene.restart(); };
    const results = () => showResults({
      title: 'Christmas Yet to Come', score: this.score, best: this.prevBest, words: this.answers,
      onAgain: again, onMenu: () => this.toMenu(),
      onBook: () => showWordBook({ onClose: results }),
    });
    results();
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

    // ghost glides toward Scrooge as the threat grows
    this.threat = Phaser.Math.Clamp(this.threat, 0, 1);
    this.shownThreat += (this.threat - this.shownThreat) * Math.min(1, dt * 3);
    const gx = Phaser.Math.Linear(GHOST_FAR, GHOST_NEAR, this.shownThreat);
    this.ghost.setTexture('gf' + (Math.floor(time / 380) % 2));
    this.ghost.x = gx;
    this.ghost.y = FEET + 4 + Math.sin(time / 700) * 3;
    this.aura.setPosition(gx - 6, this.ghost.y - 70).setAlpha(0.05 + this.shownThreat * 0.18);
    this.dark.setAlpha(0.18 + this.shownThreat * 0.3);

    // Scrooge trembles when the ghost is near
    const shake = this.shownThreat > 0.6 ? Math.sin(time / 35) * (this.shownThreat - 0.55) * 4 : 0;
    this.player.x = SCROOGE_X + shake;
    this.player.setTexture(this.phase === 'between' && !this.answers[this.answers.length - 1]?.correct ? 'sc_h' : 'sc1');
    this.scoreText.setText('SCORE ' + this.score);
  }
}
