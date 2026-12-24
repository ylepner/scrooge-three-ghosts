import Story from './Story.js';
import { txt } from '../ui.js';
import { sfx } from '../audio.js';
import { GROUND_Y } from '../config.js';
import { FAR_H, HD_SCALE, GHOST_FRAMES, paintPage } from '../art-hd.js';
import { OFFICE as WIN } from '../art-story.js';
import { h, overlay, closeSlot } from '../ui/dom.js';
import { soundButton } from '../ui/menus.js';

const FEET = GROUND_Y + 8;
const DESK = { x: 74, y: FEET + 4 };                 // left edge and floor line of Scrooge's desk
const MAN_X = 132, MARLEY_X = 266;

// Before round 1: Scrooge chases a carol singer away, then Marley's ghost warns him. Lines from Staves I and II are Dickens's own.
export default class Eve extends Story {
  constructor() { super('Eve'); }

  create() {
    this.begin(() => this.go('Past'));
    paintPage('', '#433226', '#403a36');

    // ----- the street behind the window -----
    this.add.image(0, 90, 'sky').setOrigin(0, 0).setDepth(0);
    this.add.tileSprite(0, WIN.y + WIN.h - FAR_H, 360, FAR_H, 'far').setOrigin(0, 0).setDepth(1).tilePositionX = 200;
    this.add.tileSprite(0, WIN.y + WIN.h - 22, 360, 60, 'road').setOrigin(0, 0).setDepth(2);
    this.boy = this.add.sprite(WIN.x + WIN.w + 30, WIN.y + WIN.h - 3, 'boy0').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(3);
    this.add.particles(0, WIN.y - 10, 'flake', {
      x: { min: WIN.x, max: WIN.x + WIN.w + 20 }, lifespan: 4500, speedY: { min: 35, max: 50 }, speedX: { min: -12, max: -2 },
      scale: { min: 1, max: 2 }, alpha: { min: 0.6, max: 1 }, frequency: 130,
    }).setDepth(4);
    this.add.image(0, 0, 'room_office').setOrigin(0, 0).setDepth(5);
    txt(this, 180, 223, 'SCROOGE & MARLEY', 17, '#ffe27a', { ox: 0.5, oy: 0.5, st: 2 }).setDepth(6);

    // ----- Bob at his cold high desk, Scrooge counting money by one candle -----
    this.bob = this.add.sprite(36, FEET - 42, 'p_bob').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(7);
    this.add.image(6, FEET, 'desk_bob').setOrigin(0, 1).setDepth(8);
    this.man = this.add.sprite(MAN_X, FEET - 30, 'hs_i').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(9);
    this.add.image(DESK.x, DESK.y, 'desk').setOrigin(0, 1).setDepth(10);
    this.add.image(DESK.x + 122, DESK.y - 53, 'candlestick').setOrigin(0.5, 1).setDepth(11);
    this.flame = this.add.image(DESK.x + 122, DESK.y - 75, 'flame').setOrigin(0.5, 1).setDepth(12);
    this.dark = this.add.rectangle(180, 320, 360, 640, 0x0a0c24, 0.16).setDepth(20);
    this.light = this.add.image(DESK.x + 122, DESK.y - 80, 'glow').setScale(5).setAlpha(0.6).setDepth(21).setBlendMode(1);

    // ----- Marley, still invisible -----
    this.aura = this.add.image(MARLEY_X, FEET - 60, 'glowBlue').setScale(5).setTint(0x8fffe0).setAlpha(0).setDepth(22).setBlendMode(1);
    this.marley = this.add.sprite(MARLEY_X, FEET + 40, 'hm0').setOrigin(0.5, 1).setScale(HD_SCALE).setAlpha(0).setDepth(23);
    this.marleyY = FEET + 40; this.shiver = false;

    this.story();
  }

  async story() {
    const boyX = WIN.x + 66;
    await this.wait(600);
    await this.soundOn();
    if (this.left) return;                                           // skipped meanwhile
    // a boy sings at the window (the same carol closes the game at the dinner)
    this.tweens.add({ targets: this.boy, x: boyX, duration: 500 });
    await this.wait(550);
    this.boy.setTexture('boy1'); sfx.carol(); this.notes = this.time.addEvent({ delay: 600, repeat: 5, callback: () => this.note(boyX - 8) });
    await this.say(boyX, this.boy.y - 58, 'God bless you, merry gentleman! May nothing you dismay!', 3800, { w: 150 });
    // Scrooge has no time for Christmas
    this.notes.remove(); sfx.stopMusic(); this.play('hit');
    this.cameras.main.shake(180, 0.005);
    this.man.setTexture('hs_j');
    this.tweens.add({ targets: this.man, y: this.man.y - 14, duration: 130, yoyo: true });
    this.boy.setTexture('boy0').setFlipX(true);
    this.tweens.add({ targets: this.boy, x: WIN.x + WIN.w + 40, duration: 700, delay: 250 });
    await this.say(MAN_X, FEET - 100, 'Bah! Humbug!', 1500, { size: 20 });
    this.man.setTexture('hs_i');
    await this.wait(300);
    // the candle goes out, chains rattle, Marley rises
    this.play('whoosh'); paintPage('', '#241f25', '#2a2830'); this.flame.setVisible(false); this.light.setVisible(false);
    this.tweens.add({ targets: this.dark, fillAlpha: 0.5, duration: 500 });
    this.tweens.add({ targets: this.bob, alpha: 0, duration: 400 });
    await this.wait(500);
    this.play('chains'); this.shiver = true; this.man.setTexture('hs_h');
    this.tweens.add({ targets: this.marley, alpha: 0.95, duration: 900 });
    this.tweens.add({ targets: this, marleyY: FEET - 2, duration: 1100, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: this.aura, alpha: 0.5, duration: 1100 });
    await this.wait(1200);
    await this.say(MARLEY_X - 10, FEET - 118, 'You will be haunted by Three Spirits.', 2600, { w: 170, fill: 0x12262c, stroke: 0x7ac0b8, color: '#dcfff6' });
    await this.say(MAN_X, FEET - 100, "I\u2014I think I'd rather not.", 1900);
    // the bell tolls One and the chase begins
    this.play('bell');
    this.tweens.add({ targets: [this.marley, this.aura], alpha: 0, duration: 700 });
    await this.wait(700);
    this.cameras.main.fadeOut(400, 6, 9, 32);
    await this.wait(430);
    this.go('Past');
  }

  // The scene opens with a song right after the first tap of the game. If this phone needs one more tap for sound, ask for it.
  async soundOn() {
    if (sfx.muted || await sfx.ready(1500) || this.left) return;
    await new Promise((res) => {
      const c = h('div', 'card', '<h2>Christmas Eve</h2><div class="ornament">&#10043; &#10043; &#10043;</div>');
      c.appendChild(soundButton('TAP TO BEGIN', () => { closeSlot('intro'); res(); }));
      overlay(c, { slot: 'intro' });
    });
  }

  note(x) {
    const t = txt(this, x + (Math.random() * 40 - 20), this.boy.y - 40, Math.random() < 0.5 ? '\u266A' : '\u266B', 18, '#ffe27a', { ox: 0.5, oy: 0.5 }).setDepth(30);
    this.tweens.add({ targets: t, x: t.x - 34, y: t.y - 46, alpha: 0, duration: 1500, onComplete: () => t.destroy() });
  }

  update(time) {
    this.flame.scaleY = 1 + Math.sin(time / 90) * 0.14;
    this.light.setAlpha(0.55 + Math.sin(time / 170) * 0.06);
    this.bob.x = 36 + (Math.floor(time / 70) % 2) * 0.7;             // Bob is freezing
    this.man.x = MAN_X + (this.shiver ? Math.sin(time / 28) * 1.3 : 0);
    this.marley.setTexture('hm' + (Math.floor(time / 170) % GHOST_FRAMES));
    this.marley.y = this.marleyY + Math.sin(time / 420) * 3;
  }
}
