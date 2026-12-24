import Phaser from 'phaser';
import './style.css';
import Boot from './scenes/Boot.js';
import Menu from './scenes/Menu.js';
import Eve from './scenes/Eve.js';
import Past from './scenes/Past.js';
import Present from './scenes/Present.js';
import Future from './scenes/Future.js';
import Morning from './scenes/Morning.js';
import Joy from './scenes/Joy.js';
import Dinner from './scenes/Dinner.js';
import { installAudioUnlock, sfx } from './audio.js';

document.addEventListener('contextmenu', (e) => e.preventDefault());
installAudioUnlock();
window.__sfx = sfx; // debug hook

window.__game = new Phaser.Game({
  type: location.search.includes('canvas') ? Phaser.CANVAS : Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#070a22',
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 720, height: 1280 },
  input: { activePointers: 3 },
  audio: { noAudio: true },                 // all sound comes from audio.js; a second audio engine only disturbs phones
  scene: [Boot, Menu, Eve, Past, Present, Future, Morning, Joy, Dinner],
});

// Debug: open the game with ?fps to see the frame rate and the longest frame (ms) of the last second.
if (location.search.includes('fps')) {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99;background:#000a;color:#8f8;font:12px monospace;padding:2px 6px;border-radius:4px;pointer-events:none';
  document.body.appendChild(box);
  let last = performance.now(), worst = 0, frames = 0, since = last;
  const tick = (t) => {
    worst = Math.max(worst, t - last); last = t; frames += 1;
    if (t - since >= 1000) { box.textContent = `${frames} fps, worst ${Math.round(worst)} ms`; frames = 0; worst = 0; since = t; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
