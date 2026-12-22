import Phaser from 'phaser';
import { buildTextures } from '../art.js';
import { buildHdTextures } from '../art-hd.js';

export default class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    buildTextures(this);
    buildHdTextures(this);
    const h = location.hash;
    this.scene.start(h === '#level1' ? 'Past' : h === '#level2' ? 'Present' : h === '#level3' ? 'Future' : h === '#bonus' ? 'Joy' : 'Menu');
  }
}
