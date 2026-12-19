// Parallax Victorian street shared by the menu and the levels.
import { GROUND_Y } from './config.js';

export function buildWorld(scene, theme = '') {
  const w = {};
  const k = (n) => n + theme;
  w.sky = scene.add.image(0, 0, k('sky')).setOrigin(0, 0).setDepth(0);
  w.far = scene.add.tileSprite(0, GROUND_Y - 235, 360, 200, k('far')).setOrigin(0, 0).setDepth(1);
  w.near = scene.add.tileSprite(0, GROUND_Y - 214, 360, 220, k('near')).setOrigin(0, 0).setDepth(2);
  w.ground = scene.add.tileSprite(0, GROUND_Y, 360, 640 - GROUND_Y + 220, k('ground')).setOrigin(0, 0).setDepth(3);
  w.lamps = [];
  for (let i = 0; i < 3; i++) {
    const x = 60 + i * 190;
    const lamp = scene.add.image(x, GROUND_Y + 8, 'lamp').setOrigin(0.5, 1).setScale(3).setDepth(4);
    const glow = scene.add.image(x, GROUND_Y - 58, 'glow').setScale(4).setAlpha(0.55).setDepth(4).setBlendMode(1);
    w.lamps.push({ lamp, glow, x });
  }
  w.update = (dt, speed) => {
    w.far.tilePositionX += speed * dt * 0.12;
    w.near.tilePositionX += speed * dt * 0.45;
    w.ground.tilePositionX += speed * dt;
    w.lamps.forEach((l) => {
      l.x -= speed * dt * 0.45;
      if (l.x < -30) l.x += 570;
      l.lamp.x = l.x; l.glow.x = l.x;
      l.glow.setAlpha(0.5 + Math.sin(scene.time.now / 260 + l.x) * 0.06);
    });
  };
  w.snow = scene.add.particles(0, -10, 'flake', {
    x: { min: 0, max: 400 }, lifespan: 6500, speedY: { min: 30, max: 75 }, speedX: { min: -35, max: -8 },
    scale: { min: 1, max: 2.4 }, alpha: { min: 0.5, max: 1 }, frequency: 70, quantity: 1,
  }).setDepth(30);
  return w;
}
