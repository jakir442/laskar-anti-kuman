import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import type { BossAttack, BossDefinition, WeaponId } from "../types";

export type ShotOptions = {
  texture?: "shot-enemy" | "shot-gust";
  homing?: boolean;
  destructible?: boolean;
  life?: number;
};

/** Kemampuan yang disediakan scene kepada bos. */
export type BossContext = {
  arenaLeft: number;
  target(): { x: number; y: number };
  shot(x: number, y: number, vx: number, vy: number, options?: ShotOptions): void;
  zone(x: number, y: number, w: number, h: number, warnMs: number, activeMs: number): void;
  shake(): void;
};

const G = CFG.groundY;

export class Boss {
  readonly sprite: Phaser.GameObjects.Sprite;
  hp: number;
  phase = 0;
  active = false;
  private rest = 1200;
  private index = 0;
  private moving = false;
  private time = 0;
  private decoys: Phaser.GameObjects.Sprite[] = [];
  private timers: Phaser.Time.TimerEvent[] = [];
  private tween: Phaser.Tweens.Tween | null = null;

  constructor(private scene: Phaser.Scene, readonly def: BossDefinition, private context: BossContext) {
    this.hp = def.hp;
    this.sprite = scene.add.sprite(context.arenaLeft + 760, -100, `boss-${def.id}-idle`).setDepth(8);
    this.sprite.play(`boss-${def.id}-idle`);
  }

  private get homeY(): number { return this.def.hover ? 340 : G - 76; }

  get hitbox(): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(this.sprite.x - 48, this.sprite.y - 24, 96, 100);
  }

  get decoyBoxes(): { box: Phaser.Geom.Rectangle; pop: () => void }[] {
    return this.decoys.map((decoy) => ({
      box: new Phaser.Geom.Rectangle(decoy.x - 48, decoy.y - 24, 96, 100),
      pop: () => {
        this.decoys = this.decoys.filter((item) => item !== decoy);
        decoy.destroy();
      },
    }));
  }

  enter(done: () => void): void {
    this.scene.tweens.add({ targets: this.sprite, y: this.homeY, duration: 900, ease: "Back.easeOut", onComplete: done });
  }

  /** Mengembalikan "phase" saat bos masuk fase baru. */
  damage(amount: number, weapon: WeaponId): "hit" | "phase" | "dead" | "none" {
    if (!this.active || this.hp <= 0) return "none";
    const total = weapon === this.def.weakness.weapon ? amount * this.def.weakness.multiplier : amount;
    this.hp = Math.max(0, this.hp - total);
    this.sprite.setTintFill(0xffffff);
    this.scene.time.delayedCall(60, () => this.restoreTint());
    if (this.hp <= 0) return "dead";
    const next = this.def.phases[this.phase + 1];
    if (next && this.hp / this.def.hp <= next.below) {
      this.phase += 1;
      this.index = 0;
      return "phase";
    }
    return "hit";
  }

  private restoreTint(): void {
    if (!this.sprite.active) return;
    if (this.phase > 0) this.sprite.setTint(this.phase > 1 ? 0xff8888 : 0xffc2c2);
    else this.sprite.clearTint();
  }

  update(delta: number): void {
    if (!this.active) return;
    this.time += delta;
    const player = this.context.target();
    if (!this.moving) {
      this.sprite.setFlipX(player.x > this.sprite.x);
      if (this.def.hover) this.sprite.y = 355 + Math.sin(this.time / 700) * 45;
    }
    this.rest -= delta;
    if (this.rest > 0 || this.moving) return;
    const phase = this.def.phases[this.phase];
    const attack = phase.attacks[this.index % phase.attacks.length];
    this.index += 1;
    this.sprite.play(`boss-${this.def.id}-attack`);
    const duration = this.perform(attack);
    this.later(duration, () => this.sprite.play(`boss-${this.def.id}-idle`));
    this.rest = duration + phase.rest;
  }

  private later(ms: number, action: () => void): void {
    const timer = this.scene.time.delayedCall(ms, () => {
      if (this.active) action();
    });
    this.timers = [...this.timers.filter((item) => item.getRemaining() > 0), timer];
  }

  private move(config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, "targets">): void {
    this.moving = true;
    this.tween = this.scene.tweens.add({
      ...config, targets: this.sprite,
      onComplete: () => {
        this.moving = false;
        this.sprite.y = this.homeY;
      },
    });
  }

  private perform(attack: BossAttack): number {
    const left = this.context.arenaLeft;
    const player = this.context.target();
    const side = player.x < this.sprite.x ? -1 : 1;
    const { x, y } = this.sprite;
    const shot = this.context.shot;

    switch (attack) {
      case "gust":
        [G - 22, G - 100, G - 22].forEach((height, i) =>
          this.later(350 + i * 520, () => shot(this.sprite.x + side * 50, height, side * 330, 0, { texture: "shot-gust" })));
        return 1700;
      case "volley":
        [0, 1, 2].forEach((i) =>
          this.later(300 + i * 280, () => {
            const t = this.context.target();
            const angle = Math.atan2(t.y - this.sprite.y, t.x - this.sprite.x);
            shot(this.sprite.x, this.sprite.y, Math.cos(angle) * 270, Math.sin(angle) * 270, { destructible: true });
          }));
        return 1300;
      case "dive": {
        this.context.zone(player.x - 55, G - 14, 110, 14, 650, 0);
        this.later(650, () => this.move({
          x: Phaser.Math.Clamp(player.x, left + 70, left + 890), y: G - 76, duration: 520, yoyo: true, hold: 260, ease: "Quad.easeIn",
        }));
        return 1900;
      }
      case "rain": {
        const spots = [-260, -90, 90, 260].map((offset) => Phaser.Math.Clamp(player.x + offset, left + 30, left + 930));
        spots.forEach((spot, i) => {
          this.context.zone(spot - 18, G - 8, 36, 8, 800 + i * 150, 0);
          this.later(800 + i * 150, () => shot(spot, 70, 0, 420, { destructible: true }));
        });
        return 1900;
      }
      case "slam": {
        const landing = Phaser.Math.Clamp(player.x, left + 70, left + 890);
        this.context.zone(landing - 55, G - 14, 110, 14, 700, 0);
        this.later(350, () => {
          this.moving = true;
          this.scene.tweens.add({ targets: this.sprite, x: landing, duration: 620 });
          this.tween = this.scene.tweens.add({
            targets: this.sprite, y: G - 250, duration: 310, yoyo: true, ease: "Quad.easeOut",
            onComplete: () => {
              this.moving = false;
              this.context.shake();
              for (const way of [-1, 1]) shot(this.sprite.x + way * 55, G - 16, way * 300, 0, { texture: "shot-gust" });
            },
          });
        });
        return 1700;
      }
      case "ring":
        this.later(550, () => {
          for (let i = 0; i < 9; i += 1) {
            const angle = (Math.PI * 2 * i) / 9 + this.time / 900;
            shot(this.sprite.x, this.sprite.y, Math.cos(angle) * 210, Math.sin(angle) * 210, { destructible: true });
          }
        });
        return 1500;
      case "zones":
        for (const offset of [0, -230, 230]) {
          const spot = Phaser.Math.Clamp(player.x + offset, left + 60, left + 900);
          this.context.zone(spot - 50, G - 44, 100, 44, 950, 700);
        }
        return 1800;
      case "charge": {
        const destination = x > left + 480 ? left + 90 : left + 870;
        this.context.zone(left + 20, G - 14, 920, 14, 800, 0);
        this.later(800, () => this.move({ x: destination, duration: 900, ease: "Sine.easeInOut" }));
        return 1900;
      }
      case "illusion": {
        this.decoys.forEach((decoy) => decoy.destroy());
        const spots = Phaser.Utils.Array.Shuffle([150, 480, 810]).map((offset) => left + offset);
        this.sprite.x = spots[0];
        this.decoys = spots.slice(1).map((spot) =>
          this.scene.add.sprite(spot, this.sprite.y, `boss-${this.def.id}-idle`).play(`boss-${this.def.id}-idle`).setDepth(7).setAlpha(0.8));
        this.later(900, () => {
          for (const body of [this.sprite, ...this.decoys]) {
            const t = this.context.target();
            const angle = Math.atan2(t.y - body.y, t.x - body.x);
            shot(body.x, body.y, Math.cos(angle) * 190, Math.sin(angle) * 190, { destructible: true });
          }
        });
        this.later(3600, () => {
          this.decoys.forEach((decoy) => decoy.destroy());
          this.decoys = [];
        });
        return 2600;
      }
      case "orbs":
        [-70, 0, 70].forEach((offset, i) =>
          this.later(300 + i * 250, () => shot(x + offset, y - 60, 0, -60, { homing: true, destructible: true, life: 4500 })));
        return 1600;
      case "pillars":
        [0, 1, 2].forEach((i) =>
          this.later(i * 650, () => {
            const spot = Phaser.Math.Clamp(this.context.target().x, left + 40, left + 920);
            this.context.zone(spot - 34, 90, 68, G - 90, 700, 350);
          }));
        return 2500;
      case "sweep": {
        const low = this.index % 2 === 0;
        // Sinar rendah dilompati; sinar tinggi aman bila tetap di tanah.
        this.context.zone(left + 20, low ? G - 24 : G - 110, 920, low ? 24 : 36, 1000, 600);
        return 1900;
      }
    }
  }

  defeat(done: () => void): void {
    this.active = false;
    this.timers.forEach((timer) => timer.remove());
    this.tween?.stop();
    this.decoys.forEach((decoy) => decoy.destroy());
    this.decoys = [];
    for (let i = 0; i < 9; i += 1) {
      this.scene.time.delayedCall(i * 190, () => {
        const fx = this.scene.add.sprite(this.sprite.x + Phaser.Math.Between(-55, 55), this.sprite.y + Phaser.Math.Between(-55, 55), "explosion").setDepth(20);
        fx.play("explosion").once("animationcomplete", () => fx.destroy());
        this.context.shake();
      });
    }
    this.scene.tweens.add({ targets: this.sprite, alpha: 0, scale: 0.5, delay: 900, duration: 900, onComplete: done });
  }
}
