import { sfx } from '../audio.js';
import { showPause } from './menus.js';

// Real pause: Phaser stops the scene (update, tweens, timers, particles) and every sound is frozen.
export function pauseGame(scene, { onResume, onMenu, onSkip, skipLabel } = {}) {
  scene.scene.pause();
  sfx.freeze(true);
  const thaw = () => { sfx.freeze(false); scene.scene.resume(); };
  showPause({
    onResume: () => { thaw(); onResume?.(); },
    onMenu: () => { thaw(); onMenu?.(); },
    skipLabel,
    onSkip: onSkip ? () => { thaw(); onSkip(); } : undefined,
  });
}
