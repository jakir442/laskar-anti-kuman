import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { audio } from "../systems/audio";
import { performAttack } from "../systems/boss-attacks";
import type { BossDefinition, EnemyKind, JetStyle, WeaponId } from "../types";

export type ShotOptions = {
  texture?: "shot-enemy" | "shot-gust";
  tint?: number;
  homing?: boolean;
  destructible?: boolean;
  life?: number;
  gravity?: number;
  puddle?: boolean;
  falling?: boolean;
};

/** Kemampuan yang disediakan scene kepada bos. */
export type BossContext = {
  arenaLeft: number;
  target(): { x: number; y: number };
  shot(x: number, y: number, vx: number, vy: number, options?: ShotOptions): void;
  zone(x: number, y: number, w: number, h: number, warnMs: number, activeMs: number, style?: JetStyle): void;
  spawn(kind: EnemyKind, x: number, y: number): void;
  wind(speed: number, ms: number): void;
  gravity(scale: number, ms: number): void;
  chill(ms: number): void;
  shake(): void;
  announce(name: string): void;
};

const G = CFG.groundY;

export class Boss {
  readonly sprite: Phaser.GameObjects.Sprite;
  hp: number;
  phase = 0;
  active = false;
  hidden = false;
  moving = false;
  time = 0;
  turn = 0;
  private rest = 1200;
  private ultimateDue = false;
  private sinceUltimate = 0;
  private hurt = 0;
  decoys: Phaser.GameObjects.Sprite[] = [];
  private timers: Phaser.Time.TimerEvent[] = [];
  private tween: Phaser.Tweens.Tween | null = null;

  constructor(readonly scene: Phaser.Scene, readonly def: BossDefinition, readonly context: BossContext) {
    this.hp = def.hp;
    this.sprite = scene.add.sprite(context.arenaLeft + 760, -100, this.anim("idle")).setDepth(8);
    this.sprite.play(this.anim("idle"));
  }

  anim(state: "idle" | "attack" | "hurt" | "defeat"): string { return `boss-${this.def.id}-${state}`; }

  get homeY(): number { return this.def.hover ? 340 : G - 74; }

  get hitbox(): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(this.sprite.x - 48, this.sprite.y - 22, 96, 96);
  }

  get decoyBoxes(): { box: Phaser.Geom.Rectangle; pop: () => void }[] {
    return this.decoys.map((decoy) => ({
      box: new Phaser.Geom.Rectangle(decoy.x - 48, decoy.y - 22, 96, 96),
      pop: () => {
        this.decoys = this.decoys.filter((item) => item !== decoy);
        decoy.destroy();
      },
    }));
  }

  enter(done: () => void): void {
    this.scene.tweens.add({ targets: this.sprite, y: this.homeY, duration: 900, ease: "Back.easeOut", onComplete: done });
  }

  damage(amount: number, weapon: WeaponId | "special"): "hit" | "phase" | "dead" | "none" {
    if (!this.active || this.hidden || this.hp <= 0) return "none";
    this.hp = Math.max(0, this.hp - (weapon === this.def.weakness ? amount * 1.75 : amount));
    this.hurt = 160;
    this.sprite.play(this.anim("hurt"), true);
    this.sprite.setTintFill(0xffffff);
    this.scene.time.delayedCall(60, () => this.restoreTint());
    audio.play("hit");
    if (this.hp <= 0) return "dead";
    const next = this.def.phases[this.phase + 1];
    if (next && this.hp / this.def.hp <= next.below) {
      this.phase += 1;
      this.turn = 0;
      this.rest = 900;
      this.ultimateDue = true;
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
    if (this.hurt > 0) {
      this.hurt -= delta;
      if (this.hurt <= 0) this.sprite.play(this.anim("idle"), true);
    }
    if (!this.moving && !this.hidden) {
      this.sprite.setFlipX(this.context.target().x > this.sprite.x);
      if (this.def.hover) this.sprite.y = 352 + Math.sin(this.time / 700) * 46;
    }
    this.rest -= delta;
    if (this.rest > 0 || this.moving || this.hidden) return;
    this.sinceUltimate += 1;
    if (this.phase > 0 && (this.ultimateDue || this.sinceUltimate >= 5)) {
      this.ultimate();
      return;
    }
    const phase = this.def.phases[this.phase];
    const attack = phase.attacks[this.turn % phase.attacks.length];
    this.turn += 1;
    this.sprite.play(this.anim("attack"));
    audio.play(`b-${this.def.id}-atk`);
    const duration = performAttack(this, attack);
    this.later(duration, () => this.sprite.play(this.anim("idle")));
    this.rest = duration + phase.rest;
  }

  /** Jeda ancang-ancang yang jelas, lalu pola khas dijalankan berurutan. */
  private ultimate(): void {
    this.ultimateDue = false;
    this.sinceUltimate = 0;
    const charge = 1300;
    this.context.announce(this.def.ultimate.name);
    audio.play(`b-${this.def.id}-ult`);
    this.sprite.play(this.anim("attack"));
    const aura = this.scene.add.circle(this.sprite.x, this.sprite.y, 130).setStrokeStyle(10, this.def.color).setDepth(7);
    this.scene.tweens.add({ targets: aura, scale: 0.2, alpha: 0.3, duration: charge, onComplete: () => aura.destroy() });
    let at = charge;
    for (const attack of this.def.ultimate.attacks) {
      this.later(at, () => {
        if (!this.hidden && !this.moving) performAttack(this, attack);
      });
      at += 1700;
    }
    this.later(at + 600, () => this.sprite.play(this.anim("idle")));
    this.rest = at + 1600;
  }

  later(ms: number, action: () => void): void {
    const timer = this.scene.time.delayedCall(ms, () => {
      if (this.active) action();
    });
    this.timers = [...this.timers.filter((item) => item.getRemaining() > 0), timer];
  }

  move(config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, "targets">): void {
    this.moving = true;
    this.tween = this.scene.tweens.add({
      ...config, targets: this.sprite,
      onComplete: () => {
        this.moving = false;
        this.sprite.y = this.homeY;
      },
    });
  }

  defeat(done: () => void): void {
    this.active = false;
    this.timers.forEach((timer) => timer.remove());
    this.tween?.stop();
    this.decoys.forEach((decoy) => decoy.destroy());
    this.decoys = [];
    this.sprite.setVisible(true).clearTint().play(this.anim("defeat"));
    audio.play("boss-down");
    for (let i = 0; i < 10; i += 1) {
      this.scene.time.delayedCall(i * 170, () => {
        const fx = this.scene.add.sprite(this.sprite.x + Phaser.Math.Between(-55, 55), this.sprite.y + Phaser.Math.Between(-55, 55), "explosion").setDepth(20);
        fx.play("explosion").once("animationcomplete", () => fx.destroy());
        this.context.shake();
      });
    }
    this.scene.tweens.add({ targets: this.sprite, alpha: 0, scale: 0.55, delay: 1100, duration: 800, onComplete: done });
  }
}
