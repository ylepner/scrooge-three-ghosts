import Story from './Story.js';
import { txt, NUM_FONT } from '../ui.js';
import { GROUND_Y } from '../config.js';
import { FAR_H, HD_SCALE, GHOST_FRAMES, paintPage } from '../art-hd.js';
import { DINING as WIN, CANDLES } from '../art-story.js';
import { session } from '../session.js';
import { sfx } from '../audio.js';
import { btn, clearUI, root } from '../ui/dom.js';
import { openSummary } from '../summary.js';

const TABLE_Y = 432;                       // top edge of the table
const TREE = { x: 312, y: GROUND_Y + 14 };

// The last picture: Christmas dinner at the Cratchits'. Every word remembered in round 3 lights a candle on the tree.
export default class Dinner extends Story {
  constructor() { super('Dinner'); }

  create() {
    this.begin(() => this.end());
    paintPage('', '#805436', '#8a4038');

    // ----- night outside with the three ghosts looking in -----
    this.add.image(0, 60, 'sky').setOrigin(0, 0).setDepth(0);
    this.add.tileSprite(0, WIN.y + WIN.h + 40 - FAR_H, 360, FAR_H, 'far').setOrigin(0, 0).setDepth(1).tilePositionX = 40;
    this.ghosts = [['hg', 98, 346, 0.4], ['hf', 166, 352, 2.2], ['hp', 220, 362, 4]].map(([key, x, y, ph]) => ({ key, y, ph, spr: this.add.sprite(x, y, key + '0').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(2) }));
    this.add.particles(0, WIN.y - 10, 'flake', {
      x: { min: WIN.x, max: WIN.x + WIN.w + 20 }, lifespan: 4500, speedY: { min: 32, max: 50 }, speedX: { min: -10, max: 0 },
      scale: { min: 1, max: 2 }, alpha: { min: 0.6, max: 1 }, frequency: 130,
    }).setDepth(3);
    this.add.image(0, 0, 'room_dine').setOrigin(0, 0).setDepth(5);

    // ----- the family behind the table, Tiny Tim in front of it -----
    this.add.image(150, 400, 'glow').setScale(7, 4).setAlpha(0.35).setDepth(6).setBlendMode(1);
    this.people = [['p_martha', 42], ['p_mrs', 88], ['hs_i', 138], ['p_bob', 188], ['p_peter', 234]].map(([key, x], i) => ({ x, i, spr: this.add.sprite(x, TABLE_Y + 12, key).setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(8) }));
    this.add.image(4, TABLE_Y, 'table').setOrigin(0, 0).setDepth(10);
    this.add.image(163, TABLE_Y - 7, 'ic_turkey').setScale(1.25).setDepth(11);
    this.add.image(65, TABLE_Y - 6, 'ic_pudding').setDepth(11);
    this.add.image(212, TABLE_Y - 7, 'ic_candle').setDepth(11);
    this.add.image(212, TABLE_Y - 16, 'glow').setScale(1.6).setAlpha(0.6).setDepth(11).setBlendMode(1);
    this.add.image(236, 546, 'shadow_hd').setDepth(12);
    this.tim = this.add.sprite(236, 548, 'p_tim0').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(13);

    // ----- the tree -----
    this.add.image(TREE.x, TREE.y, 'dine_tree').setOrigin(0.5, 1).setDepth(9);
    this.star = this.add.image(TREE.x, TREE.y - 200, 'star').setScale(2).setDepth(10);
    this.starGlow = this.add.image(TREE.x, TREE.y - 200, 'glow').setScale(2.4).setDepth(10).setBlendMode(1);
    this.flames = [];
    this.cameras.main.fadeIn(500, 30, 10, 10);
    this.story();
  }

  async story() {
    const words = session.recall().remembered;
    sfx.carol();
    await this.wait(800);
    await this.say(138, TABLE_Y - 56, 'A merry Christmas, Bob!', 1700);      // Stave V
    // every remembered word appears on the wall and lights its candle
    if (words.length) {
      const n = words.length;
      const title = txt(this, 180, 66, `Words you know: ${n}`, 18, '#ffe27a', { ox: 0.5, oy: 0.5, st: 4, font: NUM_FONT }).setDepth(60).setAlpha(0);
      this.tweens.add({ targets: title, alpha: 1, duration: 300 });
      await this.wait(500);
      for (let k = 0; k < n; k++) {
        this.lightCandle(CANDLES[k]); this.play('tick');
        const row = Math.floor(k / 3), inRow = Math.min(3, n - row * 3);
        const t = txt(this, 180 + ((k % 3) - (inRow - 1) / 2) * 108, 92 + row * 19, words[k].word, 15, '#fff6dc', { ox: 0.5, oy: 0.5 }).setDepth(60).setScale(0.3);
        this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.easeOut' });
        await this.wait(420);
      }
      this.play('jingle');
    }
    await this.wait(500);
    await this.peek();
    this.tim.setTexture('p_tim1'); this.play('good'); this.sparks(236, 480, 10, 0xffd84a);
    await this.say(236, 474, 'God bless Us, Every One!', 2600, { size: 15, w: 200 });   // the last words of the book
    root().querySelector('.skip-btn')?.remove();
    const b = btn('CONTINUE', 'scene-btn', () => { if (!this.scene.isPaused()) this.end(); });
    b.dataset.slot = 'hud';
    root().appendChild(b);
  }

  // Evie, the voice of the game, looks in at the window, winks and is gone
  async peek() {
    const low = WIN.y + WIN.h + 82, e = this.add.sprite(WIN.x + WIN.w / 2, low, 'evie0').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(4);
    this.tweens.add({ targets: e, y: low - 50, duration: 450, ease: 'Back.easeOut' });
    await this.wait(1050);
    e.setTexture('evie1'); this.play('open'); this.sparks(e.x + 14, low - 104, 4, 0xffe27a);
    await this.wait(550);
    e.setTexture('evie0');
    await this.wait(400);
    this.tweens.add({ targets: e, y: low, duration: 350, ease: 'Quad.easeIn', onComplete: () => e.destroy() });
    await this.wait(450);
  }

  lightCandle([dx, y]) {
    const px = TREE.x + dx, py = TREE.y - 220 + y - 12;
    const g = this.add.image(px, py, 'glow').setScale(0.1).setAlpha(0.4).setDepth(10).setBlendMode(1);
    this.tweens.add({ targets: g, scale: 0.6, duration: 250, ease: 'Back.easeOut' });
    this.flames.push(this.add.image(px, py + 5, 'flame').setOrigin(0.5, 1).setDepth(11));
  }

  end() {
    if (this.left) return;
    this.left = true; sfx.stopMusic();
    this.time.removeAllEvents(); this.time.clearPendingEvents();
    clearUI();
    // the final screen opens over this picture; a round started from the menu for a test just goes back
    if (session.rounds.some((r) => r.key !== 'joy')) openSummary(this); else this.scene.start('Menu');
  }

  update(time) {
    this.ghosts.forEach((g, i) => {
      g.spr.setTexture(g.key + (Math.floor(time / 150 + i) % GHOST_FRAMES));
      g.spr.y = g.y + Math.sin(time / 420 + g.ph) * 4; g.spr.rotation = Math.sin(time / 300 + g.ph) * 0.05;   // waving hello
    });
    this.people.forEach((p) => { p.spr.y = TABLE_Y + 12 + Math.round(Math.sin(time / 330 + p.i * 1.7) * 1.2); });
    this.flames.forEach((f, i) => { f.scaleY = 1 + Math.sin(time / 90 + i * 2) * 0.14; });
    this.starGlow.setAlpha(0.7 + Math.sin(time / 260) * 0.2);
  }
}
