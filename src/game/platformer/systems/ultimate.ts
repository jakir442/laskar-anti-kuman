import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { WEAPONS } from "../data/weapons";
import type { Boss } from "../entities/boss";
import type { Enemy } from "../entities/enemy";
import type { Player } from "../entities/player";
import type { WeaponId } from "../types";
import { audio } from "./audio";
import type { Combat } from "./combat";
import type { World } from "./hazards";

export type UltimateHooks = {
  player: Player;
  combat: Combat;
  world: World;
  enemies(): Enemy[];
  boss(): Boss | null;
  calm: boolean;
  toast(message: string): void;
};

/** Guardian Overdrive: jurus area yang bentuknya mengikuti senjata aktif. */
export function guardianOverdrive(scene: Phaser.Scene, weapon: WeaponId, hooks: UltimateHooks): boolean {
  const { player, combat } = hooks;
  if (combat.ultimate < CFG.ultimate.max) {
    hooks.toast(`Overdrive ${Math.floor(combat.ultimate)}%`);
    return false;
  }
  combat.ultimate = 0;
  const color = WEAPONS[weapon].color;
  hooks.toast(`Guardian Overdrive: ${WEAPONS[weapon].ultimate}!`);
  player.invulnerable = Math.max(player.invulnerable, CFG.ultimate.chargeMs + 700);
  player.hold("hero-victory", CFG.ultimate.chargeMs);
  audio.play("ult-charge");

  for (let i = 0; i < 20; i += 1) {
    const angle = (Math.PI * 2 * i) / 20;
    const dot = scene.add.circle(player.x + Math.cos(angle) * 130, player.y + Math.sin(angle) * 130, 6, color).setDepth(13);
    scene.tweens.add({ targets: dot, x: player.x, y: player.y - 8, scale: 0.2, delay: i * 12, duration: 340, onComplete: () => dot.destroy() });
  }
  const aura = scene.add.circle(player.x, player.y - 6, 20, color, 0.45).setStrokeStyle(4, 0xffffff).setDepth(9);
  scene.tweens.add({ targets: aura, scale: 2.8, duration: CFG.ultimate.chargeMs, onComplete: () => aura.destroy() });

  scene.time.delayedCall(CFG.ultimate.chargeMs, () => {
    audio.play("ult-blast");
    visuals(scene, weapon, player, combat);
    if (!hooks.calm) {
      scene.cameras.main.shake(420, 0.01);
      scene.cameras.main.flash(160, (color >> 16) & 255, (color >> 8) & 255, color & 255);
    }
    const view = scene.cameras.main.worldView;
    combat.clearEnemyShots();
    for (const enemy of hooks.enemies()) {
      if (!enemy.alive || enemy.actor.x < view.x - 40 || enemy.actor.x > view.right + 40) continue;
      if (weapon === "cryo") enemy.frozen = 3000;
      if (weapon === "toxic") enemy.slowed = 4000;
      combat.damageEnemy(enemy, CFG.ultimate.damage, false);
    }
    // Porsi tetap dari HP boss: besar, tetapi tidak menentukan sendirian.
    const boss = hooks.boss();
    if (boss) combat.damageBoss(null, boss.def.hp * CFG.ultimate.bossShare, "special", false);
    if (weapon === "shield") player.shield = 6000;
    if (weapon === "aero" || weapon === "nebula") player.boost();
    if (weapon === "omega") player.hp = Math.min(CFG.player.maxHealth, player.hp + 3);
    for (const block of [...hooks.world.blocks]) {
      if (block.data.x > view.x && block.data.x < view.right) {
        hooks.world.hitBlocks(new Phaser.Geom.Rectangle(block.data.x, block.data.y, block.data.w, block.data.h), weapon);
      }
    }
  });
  return true;
}

function visuals(scene: Phaser.Scene, weapon: WeaponId, player: Player, combat: Combat): void {
  const color = WEAPONS[weapon].color;
  const view = scene.cameras.main.worldView;
  const floor = CFG.groundY;
  const burst = (target: Phaser.GameObjects.Shape, props: Record<string, number>, duration = 620, delay = 0) => {
    target.setDepth(14);
    scene.tweens.add({ targets: target, ...props, alpha: 0, duration, delay, onComplete: () => target.destroy() });
  };
  const rings = (count: number) => {
    for (let i = 0; i < count; i += 1) burst(scene.add.circle(player.x, player.y, 40).setStrokeStyle(14 - i * 2, color), { scale: 14 }, 700, i * 130);
  };
  const columns = (count: number, width: number) => {
    for (let i = 0; i < count; i += 1) {
      const x = view.x + ((i + 0.5) * view.width) / count;
      const column = scene.add.rectangle(x, floor, width, 40, color, 0.85).setOrigin(0.5, 1).setStrokeStyle(3, 0xffffff);
      burst(column, { scaleY: 11, scaleX: 0.3 }, 560, i * 60);
    }
  };
  const rain = (count: number, size: number) => {
    for (let i = 0; i < count; i += 1) {
      const x = view.x + Phaser.Math.Between(0, view.width);
      const drop = scene.add.star(x + 140, view.y - 40, 5, size / 2, size, color).setStrokeStyle(2, 0xffffff);
      drop.setDepth(14);
      scene.tweens.add({ targets: drop, x, y: floor - 10, angle: 360, delay: i * 35, duration: 420, onComplete: () => burst(drop, { scale: 3 }, 220) });
    }
  };
  const orbit = (count: number, radius: number) => {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count;
      const item = scene.add.ellipse(player.x, player.y, 46, 14, color, 0.9).setDepth(14);
      scene.tweens.addCounter({
        from: 0, to: 1, duration: 800,
        onUpdate: (tween) => {
          const t = tween.getValue() ?? 0;
          item.setPosition(player.x + Math.cos(angle + t * 6) * radius * t, player.y + Math.sin(angle + t * 6) * radius * t * 0.6).setAlpha(1 - t).setRotation(angle + t * 8);
        },
        onComplete: () => item.destroy(),
      });
    }
  };

  switch (weapon) {
    case "aero": {
      for (let i = 0; i < 14; i += 1) {
        const ring = scene.add.ellipse(player.x, floor - i * 30, 70 + i * 16, 22).setStrokeStyle(5, i % 2 ? color : 0xffffff);
        burst(ring, { x: player.x + player.facing * 420, scaleX: 1.8 }, 800, i * 30);
      }
      break;
    }
    case "pulse": rings(5); break;
    case "shield": rings(2); burst(scene.add.circle(player.x, player.y, 90, color, 0.4).setStrokeStyle(8, 0xffffff), { scale: 4 }, 900); break;
    case "inferno": columns(9, 46); break;
    case "cryo": orbit(18, 520); rain(16, 16); break;
    case "thunder":
      for (let i = 0; i < 9; i += 1) {
        const x = view.x + ((i + 0.5) * view.width) / 9;
        scene.time.delayedCall(i * 50, () => combat.bolt(x + Phaser.Math.Between(-30, 30), view.y, x, floor, color));
      }
      break;
    case "titan": columns(14, 34); rings(1); break;
    case "toxic": orbit(26, 500); rings(2); break;
    case "nebula": rain(26, 18); break;
    case "omega": rings(4); columns(7, 30); rain(18, 16); break;
    default: {
      // Blaster dan pedang: sinar raksasa.
      const beam = scene.add.rectangle(player.x + player.facing * 20, player.y - 6, view.width, 90, color, 0.8)
        .setOrigin(player.facing > 0 ? 0 : 1, 0.5).setStrokeStyle(10, 0xffffff);
      burst(beam, { scaleY: 0.05 }, 650);
      rings(2);
    }
  }
}
