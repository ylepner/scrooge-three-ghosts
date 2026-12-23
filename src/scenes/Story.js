import Phaser from 'phaser';
import { setupCam, bubble } from '../ui.js';
import { sfx } from '../audio.js';
import { h, PAUSE_ICON, clearUI, root } from '../ui/dom.js';
import { pauseGame } from '../ui/pause.js';

// Base for short story scenes without any task: speech bubbles, a pause button and a quiet "skip" link.
export default class Story extends Phaser.Scene {
  begin(onSkip) {
    setupCam(this);
    clearUI();
    this.left = false;
    const pause = h('button', 'hud-btn', PAUSE_ICON);
    pause.type = 'button'; pause.dataset.slot = 'hud'; pause.setAttribute('aria-label', 'Pause');
    pause.addEventListener('click', () => {
      if (!this.left && !this.scene.isPaused()) pauseGame(this, { onMenu: () => this.go('Menu') });
    });
    const skip = h('button', 'skip-btn', 'skip scene');
    skip.type = 'button'; skip.dataset.slot = 'hud';
    skip.addEventListener('click', () => { if (!this.scene.isPaused()) onSkip(); });
    root().append(pause, skip);
  }

  wait(ms) { return new Promise((res) => this.time.delayedCall(ms, res)); }

  say(x, y, text, ms, o = {}) { bubble(this, x, y, text, ms, { w: 180, size: 14, ...o }); return this.wait(ms + 300); }

  // leave once; timers of this scene die with it, so a waiting dialogue never continues
  go(key) {
    if (this.left) return;
    this.left = true; sfx.stopMusic();
    clearUI(); this.scene.start(key);
  }

  sparks(x, y, n, tint) {
    for (let i = 0; i < n; i++) {
      const s = this.add.image(x, y, 'spark').setScale(1.8).setDepth(70);
      if (tint) s.setTint(tint);
      this.tweens.add({ targets: s, x: x + Phaser.Math.Between(-45, 45), y: y + Phaser.Math.Between(-55, 15), alpha: 0, duration: 700, onComplete: () => s.destroy() });
    }
  }

  play(name) { sfx.play(name); }
}
