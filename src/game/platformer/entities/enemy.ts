import type Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import type { EnemyData, EnemyKind } from "../types";
import { createActor, type Actor } from "./actor";

const STATS: Record<EnemyKind, { hp: number; speed: number; flies: boolean }> = {
  small: { hp: 2, speed: 60, flies: false },
  fast: { hp: 2, speed: 100, flies: false },
  spiky: { hp: 3, speed: 55, flies: true },
  armored: { hp: 6, speed: 35, flies: false },
};

export class Enemy {
  readonly actor: Actor;
  readonly sprite: Phaser.GameObjects.Sprite;
  hp: number;
  alive = true;
  private direction: 1 | -1 = -1;
  private time = 0;
  private cooldown = 1500;

  constructor(private scene: Phaser.Scene, readonly data: EnemyData) {
    const stats = STATS[data.kind];
    this.hp = stats.hp;
    this.actor = createActor(scene, data.x, data.y + 18, 36, 36);
    this.actor.body.setAllowGravity(!stats.flies);
    if (!stats.flies) this.actor.body.setGravityY(CFG.gravity);
    this.sprite = scene.add.sprite(data.x, data.y, `germ-${data.kind}-move`).setDepth(8);
    this.sprite.play(`germ-${data.kind}-move`);
    this.sync();
  }

  get kind(): EnemyKind { return this.data.kind; }

  update(delta: number, target: { x: number; y: number }, shoot: (x: number, y: number, vx: number) => void): void {
    if (!this.alive) return;
    const body = this.actor.body;
    const stats = STATS[this.kind];
    this.time += delta;
    this.cooldown -= delta;
    const dx = target.x - this.actor.x;
    let speed = stats.speed;

    if (this.actor.x <= this.data.x - this.data.range) this.direction = 1;
    if (this.actor.x >= this.data.x + this.data.range) this.direction = -1;
    if (this.kind === "fast" && Math.abs(dx) < 220 && Math.abs(dx) > 8 && Math.abs(target.y - this.actor.y) < 80) {
      this.direction = dx > 0 ? 1 : -1;
      speed = 190;
      // Berhenti di tepi area patroli agar tidak jatuh ke celah.
      if (Math.abs(this.actor.x + this.direction * 4 - this.data.x) > this.data.range) speed = 0;
    }
    body.setVelocityX(this.direction * speed);
    if (stats.flies) body.setVelocityY(Math.cos(this.time / 450) * 70);

    if (this.kind === "armored" && this.cooldown <= 0 && Math.abs(dx) < 420) {
      this.cooldown = 2400;
      this.direction = dx > 0 ? 1 : -1;
      this.sprite.play("germ-armored-attack").once("animationcomplete", () => {
        if (this.alive) this.sprite.play("germ-armored-move");
      });
      shoot(this.actor.x + this.direction * 30, this.actor.y, this.direction * 230);
    }
  }

  sync(): void {
    // Sprite kuman menghadap kiri; titik tengah badan ada di sekitar y=55 pada frame 96px.
    this.sprite.setPosition(this.actor.x, this.actor.y - 7).setFlipX(this.direction > 0);
  }

  /** Mengembalikan true bila kuman kalah. */
  hit(damage: number): boolean {
    if (!this.alive) return false;
    this.hp -= this.kind === "armored" && damage >= 3 ? damage * 1.5 : damage;
    this.sprite.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => this.sprite.clearTint());
    if (this.hp > 0) return false;
    this.alive = false;
    this.actor.destroy();
    this.sprite.play(`germ-${this.kind}-defeat`).once("animationcomplete", () => this.sprite.destroy());
    return true;
  }
}
