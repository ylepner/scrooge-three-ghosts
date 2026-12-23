import Story from './Story.js';
import { GROUND_Y } from '../config.js';
import { FAR_H, HD_SCALE, RUN_FRAMES, paintPage } from '../art-hd.js';
import { BEDROOM as WIN } from '../art-story.js';

const FEET = GROUND_Y + 8;
const BED_X = 78, WINDOW_X = 186;

// After the grave: Scrooge wakes up in his own bed on Christmas morning. The dialogue is from Stave V.
export default class Morning extends Story {
  constructor() { super('Morning'); }

  create() {
    this.begin(() => this.go('Joy'));
    paintPage('_j', '#1f1c22', '#141e2a');                           // dark room, brighter once the curtains open
    const cx = WIN.x + WIN.w / 2;

    // ----- the view, then the wall with a window hole over it -----
    this.add.image(0, 0, 'sky_j').setOrigin(0, 0).setDepth(0);
    this.add.tileSprite(0, 410 - FAR_H, 360, FAR_H, 'far_j').setOrigin(0, 0).setDepth(1).tilePositionX = -130;
    this.add.tileSprite(0, 396, 360, 60, 'road_j').setOrigin(0, 0).setDepth(2);
    this.boy = this.add.sprite(WIN.x + 96, WIN.y + WIN.h - 3, 'boy0').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(3).setAlpha(0);
    this.add.particles(0, WIN.y - 10, 'flake', {
      x: { min: WIN.x, max: WIN.x + WIN.w }, lifespan: 5500, speedY: { min: 30, max: 45 }, speedX: { min: -6, max: 4 },
      scale: { min: 1, max: 2 }, alpha: { min: 0.6, max: 1 }, frequency: 180,
    }).setDepth(4);
    this.add.image(0, 0, 'room_bed').setOrigin(0, 0).setDepth(5);
    this.curtains = [
      this.add.image(WIN.x - 12, WIN.y - 14, 'curtain').setOrigin(0, 0).setDepth(6).setDisplaySize(WIN.w / 2 + 13, 206),
      this.add.image(WIN.x + WIN.w + 12, WIN.y - 14, 'curtain').setOrigin(1, 0).setDepth(6).setDisplaySize(WIN.w / 2 + 13, 206),
    ];
    this.beam = this.add.image(0, WIN.y, 'sunbeam').setOrigin(0, 0).setDepth(5.5).setAlpha(0).setBlendMode(1);

    // ----- bed and sleeper -----
    this.add.image(0, FEET, 'bed_back').setOrigin(0, 1).setDepth(7);
    this.man = this.add.sprite(50, FEET - 18, 'ns_z').setOrigin(0.5, 1).setScale(HD_SCALE).setDepth(8);
    this.add.image(0, FEET, 'bed_quilt').setOrigin(0, 1).setDepth(9);
    this.dark = this.add.rectangle(180, 320, 360, 640, 0x040618, 0.86).setDepth(40);
    this.running = false; this.joy = false;

    this.story(cx);
  }

  async story(cx) {
    const man = this.man, tw = (o) => new Promise((res) => this.tweens.add({ ...o, onComplete: res }));
    // church bells in the dark
    for (let i = 0; i < 3; i++) this.time.delayedCall(300 + i * 750, () => this.play('bell'));
    this.tweens.add({ targets: this.dark, fillAlpha: 0.55, duration: 2300 });
    await this.wait(2300);
    man.setTexture('ns_i'); this.tweens.add({ targets: man, y: FEET - 34, duration: 220, ease: 'Back.easeOut' });
    await this.wait(350);
    await this.say(man.x + 8, FEET - 104, "My own bed! I'm alive!", 1500);
    // out of bed and to the window
    man.setDepth(12); this.play('jump');
    await tw({ targets: man, x: BED_X + 82, y: { value: FEET + 2, ease: 'Bounce.easeOut' }, duration: 420 });
    this.running = true;
    await tw({ targets: man, x: WINDOW_X, duration: 280 });
    this.running = false; man.setTexture('ns_i');
    // curtains open, sunshine comes in
    this.play('whoosh'); paintPage('_j', '#744d34', '#3d5a63');
    this.tweens.add({ targets: this.curtains, displayWidth: 24, duration: 600, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: this.dark, fillAlpha: 0, duration: 800 });
    this.tweens.add({ targets: this.beam, alpha: 0.75, duration: 900 });
    this.tweens.add({ targets: this.boy, alpha: 1, duration: 500 });
    await this.wait(900);
    await this.say(man.x, FEET - 68, "What's to-day, my fine fellow?", 1900);
    this.boy.setTexture('boy1');
    await this.say(this.boy.x, this.boy.y - 56, 'To-day! Why, CHRISTMAS DAY.', 2200, { w: 150 });
    this.boy.setTexture('boy0');
    this.joy = true; man.setTexture('ns_j'); this.play('win');
    this.sparks(man.x, FEET - 50, 14, 0xffd84a);
    await this.say(man.x, FEET - 84, "It's Christmas Day! I haven't missed it!", 2400);
    this.cameras.main.fadeOut(350, 255, 246, 220);
    await this.wait(380);
    this.go('Joy');
  }

  update(time) {
    if (this.running) this.man.setTexture('ns' + (Math.floor(time / 80) % RUN_FRAMES));
    if (this.joy) this.man.y = FEET + 2 - Math.abs(Math.sin(time / 140)) * 16;
  }
}
