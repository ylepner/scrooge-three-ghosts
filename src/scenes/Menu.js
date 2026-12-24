import Phaser from 'phaser';
import { setupCam } from '../ui.js';
import { buildWorld } from '../world.js';
import { GROUND_Y } from '../config.js';
import { GHOST_FRAMES, paintPage } from '../art-hd.js';
import { showMenu } from '../ui/menus.js';
import { clearUI } from '../ui/dom.js';
import { sfx } from '../audio.js';
import { session } from '../session.js';

const HERO = { x: 172, y: GROUND_Y + 14 };

export default class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    this.camY = 425;
    setupCam(this);
    clearUI();
    this.world = buildWorld(this);
    paintPage('', '#161a3e');
    this.cameras.main.setBackgroundColor('#060920');
    this.world.sky.y = 150;                                          // the moon hangs beside the ghosts, not behind the title
    this.world.bank.setVisible(false);
    this.world.far.tilePositionX = 4;                                // the clock tower between the title and the ghosts
    this.world.snow.setPosition(0, 90); this.world.snowNear.setPosition(0, 90);
    this.world.lamps.forEach((l) => { l.pool.setVisible(false); l.lamp.setVisible(false); l.glow.setVisible(false); });
    this.add.image(0, GROUND_Y - 214, 'dusk').setOrigin(0, 0).setDisplaySize(360, 230).setDepth(4);
    this.add.image(0, GROUND_Y - 8, 'hill').setOrigin(0, 0).setDepth(7);
    // three ghosts behind Scrooge, Scrooge with a lantern in front
    const ghost = (key, x, y, glow, tint, d) => {
      const g = this.add.image(x, y - 75, glow).setScale(4.4).setAlpha(0.4).setDepth(d).setBlendMode(1);
      if (tint) g.setTint(tint);
      return { key, y, glow: g, spr: this.add.sprite(x, y, key + '0').setOrigin(0.5, 1).setScale(2).setDepth(d) };
    };
    this.ghosts = [ghost('hf', 176, 424, 'glowBlue', 0x7f8fff, 5), ghost('hg', 62, 446, 'glowBlue', 0, 6), ghost('hp', 296, 460, 'glow', 0, 6)];
    this.add.image(HERO.x, HERO.y, 'shadow_hd').setScale(2.2).setDepth(9);
    this.add.sprite(HERO.x, HERO.y + 2, 'hs_l').setOrigin(0.5, 1).setScale(3).setDepth(10);
    this.lantern = this.add.image(HERO.x + 30, HERO.y - 46, 'glow').setScale(3.2).setDepth(11).setBlendMode(1);
    this.t = 0;

    this.openMenu = () => showMenu({
      onPlay: () => { session.reset(); clearUI(); this.scene.start('Eve'); },
      onLevel: (key) => { clearUI();      /* rounds chosen one by one add up to one game */ this.scene.start(key); },
    });
    this.openMenu();
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.t += dt;
    this.world.update(dt, 0);
    this.ghosts.forEach((g, i) => {
      g.spr.setTexture(g.key + (Math.floor(this.t * 6 + i) % GHOST_FRAMES));
      g.spr.y = g.y + Math.sin(this.t * 1.6 + i * 2) * 4;
    });
    this.lantern.setAlpha(0.6 + Math.sin(this.t * 7) * 0.06 + Math.sin(this.t * 3.1) * 0.06);
  }
}
