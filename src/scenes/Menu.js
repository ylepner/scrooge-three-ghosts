import Phaser from 'phaser';
import { setupCam } from '../ui.js';
import { buildWorld } from '../world.js';
import { PLAYER_X, GROUND_Y } from '../config.js';
import { showMenu } from '../ui/menus.js';
import { showWordBook } from '../ui/wordbook.js';
import { clearUI } from '../ui/dom.js';
import { sfx } from '../audio.js';
import { session } from '../session.js';

export default class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    this.camY = 425;
    setupCam(this);
    clearUI();
    this.world = buildWorld(this);
    this.player = this.add.sprite(PLAYER_X + 20, GROUND_Y + 8, 'sc0').setOrigin(0.5, 1).setScale(3).setDepth(10);
    this.ghost = this.add.sprite(32, GROUND_Y - 30, 'gp0').setOrigin(0.5, 1).setScale(3).setDepth(9).setAlpha(0.85);
    this.add.image(36, GROUND_Y - 80, 'glowBlue').setScale(3).setAlpha(0.5).setDepth(8).setBlendMode(1);
    this.t = 0;

    const goBook = () => {
      showWordBook({ onClose: () => this.openMenu() });
    };
    this.openMenu = () => showMenu({
      onPlay: () => { session.reset(); clearUI(); this.scene.start('Past'); },
      onBook: goBook,
      onLevel: (key) => { session.reset(); clearUI(); this.scene.start(key); },
    });
    this.openMenu();
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.t += dt;
    this.world.update(dt, 60);
    this.player.setTexture('sc' + (Math.floor(this.t * 8) % 4));
    this.ghost.setTexture('gp' + (Math.floor(this.t * 3) % 2));
    this.ghost.y = GROUND_Y - 30 + Math.sin(this.t * 2) * 4;
  }
}
