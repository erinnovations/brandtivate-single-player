import type * as Phaser from "phaser";
import type { PrizeWheelSettings } from "./types";

const CONFETTI_COLORS = [
  0xff_00_00, 0x00_ff_00, 0x00_00_ff, 0xff_ff_00, 0xff_00_ff, 0x00_ff_ff,
  0xff_88_00, 0x88_ff_00,
];

/**
 * Play the configured celebration animation after a spin completes.
 */
export function playCelebration(
  scene: Phaser.Scene,
  settings: PrizeWheelSettings,
  wheelContainer: Phaser.GameObjects.Container,
  wheelRadius: number
): void {
  const type = settings.celebrationType || "confetti";
  if (type === "none") {
    return;
  }

  const { width, height } = scene.scale;
  const duration = (settings.celebrationDuration || 3) * 1000;

  if (type === "confetti") {
    createConfetti(scene, width, height, duration);
  } else if (type === "glow") {
    createGlow(scene, width, height, duration, wheelRadius);
  } else if (type === "bounce") {
    createBounce(scene, wheelContainer, duration);
  }
}

function createConfetti(
  scene: Phaser.Scene,
  w: number,
  h: number,
  duration: number
): void {
  for (let i = 0; i < 60; i++) {
    const gfx = scene.add.graphics();
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? 0xff_ff_ff;
    gfx.fillStyle(color, 1);
    const size = 3 + Math.random() * 5;
    gfx.fillRect(-size / 2, -size / 2, size, size);
    gfx.setPosition(Math.random() * w, -20 - Math.random() * 100);

    scene.tweens.add({
      targets: gfx,
      y: h + 50,
      x: gfx.x + (Math.random() - 0.5) * 200,
      angle: Math.random() * 720,
      alpha: 0,
      duration: duration * (0.5 + Math.random() * 0.5),
      ease: "Quad.easeIn",
      onComplete: () => gfx.destroy(),
    });
  }
}

function createGlow(
  scene: Phaser.Scene,
  w: number,
  h: number,
  duration: number,
  wheelRadius: number
): void {
  const glow = scene.add.graphics();
  glow.fillStyle(0xff_dd_44, 0.3);
  glow.fillCircle(w / 2, h / 2, wheelRadius * 1.2);
  glow.setAlpha(0);

  scene.tweens.add({
    targets: glow,
    alpha: { from: 0, to: 0.6 },
    yoyo: true,
    repeat: 2,
    duration: duration / 6,
    ease: "Sine.easeInOut",
    onComplete: () => glow.destroy(),
  });
}

function createBounce(
  scene: Phaser.Scene,
  wheelContainer: Phaser.GameObjects.Container,
  duration: number
): void {
  scene.tweens.add({
    targets: wheelContainer,
    scaleX: { from: 1, to: 1.08 },
    scaleY: { from: 1, to: 1.08 },
    yoyo: true,
    repeat: 3,
    duration: duration / 8,
    ease: "Bounce.easeOut",
  });
}
