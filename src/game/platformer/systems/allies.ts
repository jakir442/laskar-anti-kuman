import Phaser from "phaser";
import type { Enemy } from "../entities/enemy";
import type { Player } from "../entities/player";
import type { AllyId } from "../types";
import { audio } from "./audio";

export const ALLIES: Record<AllyId, { name: string; skill: string }> = {
  sekar: { name: "Sekar", skill: "memulihkan nyawa dan menebar kelopak obat" },
  badak: { name: "Badak", skill: "menyeruduk kuman dan menahan peluru" },
  elang: { name: "Elang", skill: "menukik menyambar kuman dari udara" },
  kancil: { name: "Kancil", skill: "menarik barang dan memasang jebakan" },
};
const DURATION = 35000;

export type AllyHooks = {
  player: Player;
  enemies(): Enemy[];
  strike(box: Phaser.Geom.Rectangle, damage: number): void;
  block(box: Phaser.Geom.Rectangle): void;
  pull(x: number, y: number, radius: number): void;
};

/** Pendamping panggilan: mengikuti pemain dan punya satu kemampuan. Tanpa badan fisika. */
export class Ally {
  private sprite: Phaser.GameObjects.Sprite | null = null;
  id: AllyId | null = null;
  time = 0;
  private cooldown = 0;
  private busy = false;

  constructor(private scene: Phaser.Scene, private hooks: AllyHooks) {}

  get left(): number { return this.time / DURATION; }

  summon(id: AllyId): void {
    this.dismiss();
    this.id = id;
    this.time = DURATION;
    this.cooldown = 600;
    const { x, y } = this.hooks.player;
    this.sprite = this.scene.add.sprite(x - 60, y - 40, `ally-${id}`).setDepth(9).setScale(0.2).play(`ally-${id}`);
    this.scene.tweens.add({ targets: this.sprite, scale: 1, duration: 300, ease: "Back.easeOut" });
    const ring = this.scene.add.circle(x - 60, y - 30, 20).setStrokeStyle(6, 0xfde047).setDepth(9);
    this.scene.tweens.add({ targets: ring, scale: 4, alpha: 0, duration: 420, onComplete: () => ring.destroy() });
    audio.play("ally");
  }

  dismiss(): void {
    if (this.sprite) {
      this.scene.tweens.killTweensOf(this.sprite);
      this.sprite.destroy();
    }
    this.sprite = null;
    this.id = null;
    this.busy = false;
    this.time = 0;
  }

  private nearest(range: number): Enemy | null {
    const { x } = this.hooks.player;
    return this.hooks.enemies()
      .filter((e) => e.alive && Math.abs(e.actor.x - x) < range)
      .sort((a, b) => Math.abs(a.actor.x - x) - Math.abs(b.actor.x - x))[0] ?? null;
  }

  private dash(toX: number, toY: number, hit: () => void): void {
    const sprite = this.sprite;
    if (!sprite) return;
    this.busy = true;
    sprite.setFlipX(toX < sprite.x);
    this.scene.tweens.add({ targets: sprite, x: toX, y: toY, duration: 260, ease: "Quad.easeIn", onComplete: () => { hit(); this.busy = false; } });
  }

  update(delta: number): void {
    const sprite = this.sprite;
    if (!sprite || !this.id) return;
    this.time -= delta;
    if (this.time <= 0) {
      this.dismiss();
      return;
    }
    const { player } = this.hooks;
    this.cooldown -= delta;
    if (!this.busy) {
      const flies = this.id === "elang";
      sprite.x = Phaser.Math.Linear(sprite.x, player.x - player.facing * 56, 0.09);
      sprite.y = Phaser.Math.Linear(sprite.y, player.y - (flies ? 70 : 14), 0.12);
      sprite.setFlipX(player.facing < 0);
    }
    if (this.id === "kancil") this.hooks.pull(player.x, player.y, 280);
    if (this.id === "badak") this.hooks.block(new Phaser.Geom.Rectangle(sprite.x - 45, sprite.y - 40, 90, 80));
    if (this.cooldown > 0 || this.busy) return;

    const target = this.nearest(this.id === "badak" ? 380 : 460);
    if (this.id === "sekar") {
      this.cooldown = 3500;
      player.hp = Math.min(10, player.hp + 1);
      for (let i = 0; i < 10; i += 1) {
        const angle = (Math.PI * 2 * i) / 10;
        const petal = this.scene.add.ellipse(player.x, player.y - 10, 12, 7, i % 2 ? 0xf472b6 : 0x86efac).setAngle(i * 36).setDepth(11);
        this.scene.tweens.add({ targets: petal, x: player.x + Math.cos(angle) * 130, y: player.y - 10 + Math.sin(angle) * 80, alpha: 0, duration: 520, onComplete: () => petal.destroy() });
      }
      this.hooks.strike(new Phaser.Geom.Rectangle(player.x - 130, player.y - 90, 260, 150), 2);
    } else if (this.id === "kancil") {
      this.cooldown = 3000;
      if (!target) return;
      const bomb = this.scene.add.circle(sprite.x, sprite.y, 9, 0x0f172a).setStrokeStyle(3, 0xfbbf24).setDepth(10);
      this.scene.tweens.add({
        targets: bomb, x: target.actor.x, y: target.actor.y, duration: 420,
        onComplete: () => {
          const { x, y } = bomb;
          bomb.destroy();
          const fx = this.scene.add.sprite(x, y, "explosion").setDepth(12).play("explosion");
          fx.once("animationcomplete", () => fx.destroy());
          audio.play("explode");
          this.hooks.strike(new Phaser.Geom.Rectangle(x - 60, y - 60, 120, 120), 4);
        },
      });
    } else if (target) {
      this.cooldown = this.id === "elang" ? 1500 : 2600;
      const { x, y } = target.actor;
      this.dash(x, this.id === "elang" ? y : player.y - 14, () => {
        this.hooks.strike(new Phaser.Geom.Rectangle(x - 55, y - 50, 110, 100), this.id === "elang" ? 4 : 6);
        audio.play("hit");
      });
    }
  }
}
