import Phaser from 'phaser';
import { buildTextures } from '../art.js';
import { buildHdTextures } from '../art-hd.js';
import { buildStoryTextures } from '../art-story.js';
import { DICKENS } from '../vocab.js';
import { session } from '../session.js';
import { showInstructions } from '../ui/menus.js';

export default class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    buildTextures(this);
    buildHdTextures(this);
    buildStoryTextures(this);
    const h = location.hash;
    // Test links to the story scenes: a tap first (browsers allow sound only after one) and sample answers.
    if (h === '#morning' || h === '#dinner') {
      if (h === '#dinner') session.add('future', 'Christmas Yet to Come', 0, DICKENS.map((w, i) => ({ form: w.form, correct: i % 4 !== 3 })));
      showInstructions({ kicker: 'TEST', title: h === '#morning' ? 'Christmas Morning' : 'Christmas Dinner', onGo: () => this.scene.start(h === '#morning' ? 'Morning' : 'Dinner') });
      return;
    }
    this.scene.start(h === '#level1' ? 'Past' : h === '#level2' ? 'Present' : h === '#level3' ? 'Future' : h === '#bonus' ? 'Joy' : 'Menu');
  }
}
