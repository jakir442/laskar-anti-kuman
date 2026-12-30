import type Phaser from "phaser";
import { WEAPONS } from "../data/weapons";
import type { WeaponId } from "../types";

/** Efek visual yang berbeda untuk tiap armor: rentetan tembakan, dash, dan ledakan kematian. */
type Props = Record<string, number>;

const vanish = (scene: Phaser.Scene, item: Phaser.GameObjects.Shape, props: Props, duration = 280) => {
  item.setDepth(11);
  scene.tweens.add({ targets: item, ...props, alpha: 0, duration, onComplete: () => item.destroy() });
};
const rand = (range: number) => (Math.random() - 0.5) * range;

const bolt = (scene: Phaser.Scene, x: number, y: number, dx: number, color: number) => {
  const g = scene.add.graphics().setDepth(11).lineStyle(3, color, 1).beginPath().moveTo(x, y);
  for (let i = 1; i <= 4; i += 1) g.lineTo(x + (dx * i) / 4, y + rand(26));
  g.strokePath();
  scene.tweens.add({ targets: g, alpha: 0, duration: 160, onComplete: () => g.destroy() });
};

/** Semburan di ujung senjata saat tombol tembak ditahan. */
export function muzzle(scene: Phaser.Scene, weapon: WeaponId, x: number, y: number, dir: 1 | -1): void {
  const color = WEAPONS[weapon].color;
  switch (weapon) {
    case "aero":
      vanish(scene, scene.add.ellipse(x, y, 10, 36).setStrokeStyle(3, color), { x: x + dir * 50, scaleX: 2, scaleY: 1.6 });
      break;
    case "pulse":
      vanish(scene, scene.add.circle(x, y, 8).setStrokeStyle(4, color), { scale: 4 });
      break;
    case "shield":
      vanish(scene, scene.add.polygon(x, y, [12, 0, 36, 0, 48, 21, 36, 42, 12, 42, 0, 21], color, 0.35).setStrokeStyle(3, color), { scale: 1.6, angle: 40 });
      break;
    case "inferno":
      for (let i = 0; i < 4; i += 1) vanish(scene, scene.add.circle(x, y + rand(18), 7, i % 2 ? color : 0xfde047), { x: x + dir * (30 + i * 12), y: y - 20 - i * 5, scale: 0.2 });
      break;
    case "cryo":
      for (let i = 0; i < 4; i += 1) vanish(scene, scene.add.star(x, y, 6, 2, 8, 0xe0f2fe).setStrokeStyle(1, color), { x: x + dir * (36 + rand(30)), y: y + rand(56), angle: 120 });
      break;
    case "thunder":
      for (let i = 0; i < 3; i += 1) bolt(scene, x, y + rand(10), dir * (44 + rand(30)), i ? color : 0xffffff);
      break;
    case "titan":
      for (let i = 0; i < 6; i += 1) vanish(scene, scene.add.rectangle(x + rand(30), y + 30, 9, 9, i % 2 ? color : 0xa8a29e), { x: x + dir * 30 + rand(80), y: y - 14 + rand(20), angle: 200 }, 340);
      scene.cameras.main.shake(70, 0.003);
      break;
    case "toxic":
      for (let i = 0; i < 4; i += 1) vanish(scene, scene.add.circle(x, y, 5 + i, color, 0.6).setStrokeStyle(2, 0xa3e635), { x: x + dir * (20 + i * 14), y: y + rand(44), scale: 1.7 }, 400);
      break;
    case "nebula":
      for (let i = 0; i < 3; i += 1) vanish(scene, scene.add.star(x, y, 5, 3, 9, i % 2 ? 0xfde68a : color), { x: x + dir * 24 + rand(40), y: y + rand(50), angle: 220 }, 320);
      break;
    case "omega":
      vanish(scene, scene.add.circle(x, y, 9).setStrokeStyle(4, color), { scale: 3 });
      vanish(scene, scene.add.circle(x, y, 7, 0xfde047), { x: x + dir * 40, scale: 2 }, 200);
      break;
    default:
      vanish(scene, scene.add.star(x, y, 8, 4, 13, 0xbae6fd), { scale: 0.3, angle: 90 }, 120);
  }
}

/** Jejak dash; dipanggil berulang selama dash berlangsung. */
export function dashTrail(scene: Phaser.Scene, weapon: WeaponId, x: number, y: number, dir: 1 | -1): void {
  const color = WEAPONS[weapon].color;
  const back = x - dir * 22;
  switch (weapon) {
    case "aero":
      vanish(scene, scene.add.ellipse(back, y, 18, 58).setStrokeStyle(3, color), { scaleY: 1.5, x: back - dir * 30 }, 300);
      break;
    case "pulse":
      vanish(scene, scene.add.circle(back, y, 16).setStrokeStyle(4, color), { scale: 2.4 }, 320);
      break;
    case "shield":
      vanish(scene, scene.add.arc(x + dir * 30, y, 34, dir > 0 ? -70 : 110, dir > 0 ? 70 : 250).setStrokeStyle(6, color), { scale: 1.3 }, 200);
      break;
    case "inferno":
      for (let i = 0; i < 3; i += 1) vanish(scene, scene.add.triangle(back + rand(14), y + 16 + rand(24), 0, 22, 9, 0, 18, 22, i % 2 ? color : 0xfde047), { y: y - 30, scale: 0.3 }, 360);
      break;
    case "cryo":
      for (let i = 0; i < 3; i += 1) vanish(scene, scene.add.rectangle(back, y + rand(50), 12, 12, 0xbae6fd).setAngle(45).setStrokeStyle(2, color), { x: back - dir * 24, scale: 0.2 }, 420);
      break;
    case "thunder":
      bolt(scene, x, y + rand(30), -dir * 70, color);
      bolt(scene, x, y + rand(30), -dir * 50, 0xffffff);
      break;
    case "titan":
      for (let i = 0; i < 3; i += 1) vanish(scene, scene.add.circle(back + rand(20), y + 28, 9, 0xa8a29e, 0.85), { y: y + 6 + rand(14), scale: 2 }, 380);
      scene.cameras.main.shake(60, 0.004);
      break;
    case "toxic":
      for (let i = 0; i < 3; i += 1) vanish(scene, scene.add.circle(back + rand(16), y + rand(44), 8, color, 0.55), { scale: 2.2, y: y - 16 + rand(30) }, 480);
      break;
    case "nebula":
      for (let i = 0; i < 3; i += 1) vanish(scene, scene.add.star(back, y + rand(46), 5, 3, 10, i % 2 ? 0xfde68a : color), { angle: 240, scale: 0.2 }, 460);
      break;
    case "omega":
      [0xef4444, 0xfacc15, 0x38bdf8].forEach((tint, i) => vanish(scene, scene.add.ellipse(back - dir * i * 14, y, 22, 60, tint, 0.55), { scaleX: 0.2 }, 260));
      break;
    default:
      vanish(scene, scene.add.rectangle(back, y + rand(40), 34, 4, color), { x: back - dir * 46, scaleX: 0.2 }, 220);
  }
}

/** Ledakan menjadi butiran saat pemain kalah. */
export function shatter(scene: Phaser.Scene, weapon: WeaponId, x: number, y: number): void {
  const color = weapon === "blaster" || weapon === "sword" ? 0x10b981 : WEAPONS[weapon].color;
  const palette = [color, color, 0xffffff, 0x0ea5e9, 0xf59e0b, 0xf2c6a0];
  for (let i = 0; i < 54; i += 1) {
    const angle = (Math.PI * 2 * i) / 54 + rand(0.4);
    const speed = 60 + Math.random() * 170;
    const piece = scene.add.rectangle(x + rand(20), y + rand(40), 5 + Math.random() * 8, 5 + Math.random() * 8, palette[i % palette.length])
      .setStrokeStyle(1, 0x0f172a);
    vanish(scene, piece, { x: x + Math.cos(angle) * speed, y: y + Math.sin(angle) * speed + 40, angle: rand(720), scale: 0.3 }, 750 + Math.random() * 300);
  }
  for (const [delay, tint] of [[0, 0xffffff], [120, color], [240, 0xf59e0b]]) {
    scene.time.delayedCall(delay, () => vanish(scene, scene.add.circle(x, y, 14).setStrokeStyle(7, tint), { scale: 8 }, 520));
  }
}
