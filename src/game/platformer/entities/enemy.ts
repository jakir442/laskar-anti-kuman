import type Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import type { EnemyData, EnemyKind } from "../types";
import { createActor, type Actor } from "./actor";

type Stats = { hp: number; speed: number; flies: boolean; art: "small" | "spiky" | "armored" | "fast" | "turret" | "drone"; size: number; scale: number };
const STATS: Record<EnemyKind, Stats> = {
  small: { hp: 3, speed: 70, flies: false, art: "small", size: 36, scale: 1 },
  fast: { hp: 3, speed: 110, flies: false, art: "fast", size: 34, scale: 1 },
  spiky: { hp: 4, speed: 60, flies: true, art: "spiky", size: 36, scale: 1 },
  armored: { hp: 9, speed: 40, flies: false, art: "armored", size: 40, scale: 1 },
  turret: { hp: 6, speed: 0, flies: false, art: "turret", size: 40, scale: 1 },
  drone: { hp: 4, speed: 90, flies: true, art: "drone", size: 38, scale: 1 },
  elite: { hp: 36, speed: 55, flies: false, art: "armored", size: 66, scale: 1.65 },
};

export type EnemyShot = (x: number, y: number, vx: number, vy: number) => void;

export class Enemy {
  readonly actor: Actor;
  readonly sprite: Phaser.GameObjects.Sprite;
  hp: number;
  alive = true;
  frozen = 0;
  slowed = 0;
  private direction: 1 | -1 = -1;
  private time = 0;
  private cooldown: number;
  private charge = 0;
  private readonly stats: Stats;

  constructor(private scene: Phaser.Scene, readonly data: EnemyData, tier: number) {
    this.stats = STATS[data.kind];
    this.hp = Math.round(this.stats.hp * (1 + tier * 0.06));
    this.cooldown = 1400 + (data.x % 700);
    const { size } = this.stats;
    this.actor = createActor(scene, data.x, data.y + size / 2, size, size);
    this.actor.body.setAllowGravity(!this.stats.flies);
    if (!this.stats.flies) this.actor.body.setGravityY(CFG.gravity);
    this.sprite = scene.add.sprite(data.x, data.y, this.animation("move")).setDepth(8).setScale(this.stats.scale);
    if (data.kind === "elite") this.sprite.setTint(0xffc46b);
    this.sprite.play(this.animation("move"));
    this.sync();
  }

  get kind(): EnemyKind { return this.data.kind; }
  private animation(state: "move" | "attack" | "defeat"): string { return `germ-${this.stats.art}-${state}`; }

  update(delta: number, target: { x: number; y: number }, shoot: EnemyShot): void {
    if (!this.alive) return;
    const body = this.actor.body;
    this.frozen = Math.max(0, this.frozen - delta);
    this.slowed = Math.max(0, this.slowed - delta);
    if (this.frozen > 0) {
      body.setVelocityX(0);
      if (this.stats.flies) body.setVelocityY(0);
      this.sprite.setTint(0x93c5fd);
      this.sprite.anims.pause();
      return;
    }
    this.sprite.anims.resume();
    if (this.kind === "elite") this.sprite.setTint(0xffc46b);
    else if (this.slowed > 0) this.sprite.setTint(0xd8b4fe);
    else this.sprite.clearTint();

    const pace = this.slowed > 0 ? 0.4 : 1;
    this.time += delta * pace;
    this.cooldown -= delta * pace;
    this.charge = Math.max(0, this.charge - delta);
    const dx = target.x - this.actor.x;
    const near = Math.abs(dx) < 460 && Math.abs(target.y - this.actor.y) < 220;
    let speed = this.stats.speed;

    if (this.actor.x <= this.data.x - this.data.range) this.direction = 1;
    if (this.actor.x >= this.data.x + this.data.range) this.direction = -1;
    const hunter = this.kind === "fast" || (this.kind === "elite" && this.charge > 0);
    if (hunter && Math.abs(dx) < 280 && Math.abs(dx) > 10) {
      this.direction = dx > 0 ? 1 : -1;
      speed = this.kind === "elite" ? 250 : 200;
      // Berhenti di tepi area patroli agar tidak jatuh ke celah.
      if (Math.abs(this.actor.x + this.direction * 6 - this.data.x) > this.data.range) speed = 0;
    }
    body.setVelocityX(this.direction * speed * pace);
    if (this.stats.flies) body.setVelocityY(Math.cos(this.time / 450) * (this.kind === "drone" ? 40 : 75) * pace);

    if (this.cooldown > 0 || !near) return;
    const aim = dx > 0 ? 1 : -1;
    if (this.kind === "armored" || this.kind === "turret") {
      this.cooldown = this.kind === "turret" ? 1900 : 2500;
      this.direction = aim;
      this.attack();
      shoot(this.actor.x + aim * 30, this.actor.y - 4, aim * 250, 0);
    } else if (this.kind === "drone") {
      this.cooldown = 2200;
      this.attack();
      const angle = Math.atan2(target.y - this.actor.y, dx);
      shoot(this.actor.x, this.actor.y + 16, Math.cos(angle) * 220, Math.sin(angle) * 220);
    } else if (this.kind === "elite") {
      this.cooldown = 3000;
      this.attack();
      this.charge = 1100;
      for (const vy of [-90, 0]) shoot(this.actor.x + aim * 44, this.actor.y - 10, aim * 260, vy);
    }
  }

  private attack(): void {
    if (this.stats.art === "turret" || this.stats.art === "drone") {
      this.scene.tweens.add({ targets: this.sprite, scaleY: 0.85, yoyo: true, duration: 110 });
      return;
    }
    this.sprite.play(this.animation("attack")).once("animationcomplete", () => {
      if (this.alive) this.sprite.play(this.animation("move"));
    });
  }

  sync(): void {
    this.sprite.setPosition(this.actor.x, this.actor.y - 7 * this.stats.scale).setFlipX(this.direction > 0);
  }

  /** Mengembalikan true bila kuman kalah. */
  hit(damage: number): boolean {
    if (!this.alive) return false;
    this.hp -= damage;
    this.sprite.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => this.sprite.active && this.sprite.clearTint());
    if (this.hp > 0) return false;
    this.kill();
    return true;
  }

  private kill(): void {
    this.alive = false;
    this.actor.destroy();
    if (this.stats.art === "turret" || this.stats.art === "drone") {
      const fx = this.scene.add.sprite(this.sprite.x, this.sprite.y, "explosion").setDepth(12).play("explosion");
      fx.once("animationcomplete", () => fx.destroy());
      this.sprite.destroy();
      return;
    }
    this.sprite.clearTint().play(this.animation("defeat")).once("animationcomplete", () => this.sprite.destroy());
  }
}
