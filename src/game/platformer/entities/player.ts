import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { WEAPONS } from "../data/weapons";
import { dashTrail, shatter } from "../systems/armor-effects";
import { audio, type Sfx } from "../systems/audio";
import { formKey } from "../systems/forms";
import type { InputManager } from "../systems/input";
import type { WeaponId } from "../types";
import { createActor, type Actor } from "./actor";

export type Ground = { conveyor: number; ice: boolean; wind: number; gravity: number };

const P = CFG.player;

/** Gaya gerak dash tiap armor. */
const DASH_POSE: Partial<Record<WeaponId, string>> = {
  aero: "guardian-spin", toxic: "guardian-spin", omega: "guardian-spin", titan: "guardian-thrust", cryo: "guardian-thrust",
};

export class Player {
  readonly actor: Actor;
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly gear: Phaser.GameObjects.Graphics;
  facing: 1 | -1 = 1;
  hp: number = P.maxHealth;
  energy: number = P.maxEnergy;
  invulnerable = 0;
  shield = 0;
  omega = 0;
  frozen = 0;
  dashTime = 0;
  dashCooldown = 0;
  wallSliding = false;
  flying = false;
  weapon: WeaponId = "blaster";
  private wallLock = 0;
  private hurtTime = 0;
  private poseTime = 0;
  private airDashUsed = false;
  private coyote = 0;
  private buffer = 0;
  private airJumped = false;
  private hovering = false;
  private lungeTime = 0;
  private trailClock = 0;
  bursting = false;
  onSlope = false;
  climbing = false;
  giant = 0;
  spirit = 0;
  speed = 0;
  dead = false;
  private flight = 0;
  private wasGrounded = true;
  private clock = 0;

  constructor(private scene: Phaser.Scene, x: number) {
    this.actor = createActor(scene, x, CFG.groundY, 28, 62);
    this.actor.body.setGravityY(CFG.gravity).setMaxVelocityY(820);
    this.gear = scene.add.graphics().setDepth(9);
    this.sprite = scene.add.sprite(x, CFG.groundY, "hero-idle").setDepth(10);
    this.sync();
  }

  get x(): number { return this.actor.x; }
  get y(): number { return this.actor.y; }
  get grounded(): boolean { return this.onSlope || this.actor.body.blocked.down || this.actor.body.touching.down; }

  /** Menempelkan kaki ke permukaan miring; dipanggil tiap langkah sebelum input diolah. */
  follow(surface: number | null): void {
    const body = this.actor.body;
    const was = this.onSlope;
    this.onSlope = false;
    if (surface === null || body.velocity.y < -40) return;
    // Saat menuruni, tetap menempel selama jaraknya kecil.
    if (body.bottom >= surface - (was ? 22 : 4)) {
      body.position.y = surface - body.height;
      body.velocity.y = 0;
      this.onSlope = true;
    }
  }

  private play(key: string, ignore = true): void {
    this.sprite.play(formKey(this.scene, key, this.weapon), ignore);
  }

  update(delta: number, input: InputManager, ground: Ground, climb: (direction: number) => boolean): void {
    const body = this.actor.body;
    const onGround = this.grounded;
    const tick = (value: number) => Math.max(0, value - delta);
    this.clock += delta;
    this.invulnerable = tick(this.invulnerable);
    this.shield = tick(this.shield);
    this.omega = tick(this.omega);
    this.frozen = tick(this.frozen);
    this.giant = tick(this.giant);
    this.spirit = tick(this.spirit);
    this.speed = tick(this.speed);
    this.dashTime = tick(this.dashTime);
    this.dashCooldown = tick(this.dashCooldown);
    this.wallLock = tick(this.wallLock);
    this.hurtTime = tick(this.hurtTime);
    this.poseTime = tick(this.poseTime);
    this.lungeTime = tick(this.lungeTime);
    this.buffer = tick(this.buffer);
    this.coyote = onGround ? P.coyoteMs : tick(this.coyote);
    body.setGravityY(CFG.gravity * ground.gravity);

    if (onGround) {
      if (!this.wasGrounded) {
        audio.play("land");
        this.dust();
      }
      this.airDashUsed = false;
      this.airJumped = false;
      this.hovering = false;
      this.flight = 0;
      this.energy = Math.min(P.maxEnergy, this.energy + (P.energyPerSecond * delta) / 1000);
    }
    this.wasGrounded = onGround;

    const direction = (input.isDown("right") ? 1 : 0) - (input.isDown("left") ? 1 : 0);
    if (input.consume("jump")) this.buffer = P.bufferMs;
    const dash = input.consume("dash");
    this.flying = false;
    if (this.hurtTime > 0) return;

    if (direction !== 0 && this.wallLock <= 0 && this.dashTime <= 0) this.facing = direction > 0 ? 1 : -1;
    // Tembok panjat: tahan arah ke tembok untuk memanjat.
    const wasClimbing = this.climbing;
    this.climbing = climb(direction) && this.dashTime <= 0;
    if (this.climbing) {
      body.setVelocityY(-210);
      this.airJumped = false;
    } else if (wasClimbing && direction !== 0 && body.velocity.y < 0) {
      body.setVelocityY(-300);
    }
    this.wallSliding = !this.climbing && !onGround && body.velocity.y > 0 &&
      ((direction < 0 && body.blocked.left) || (direction > 0 && body.blocked.right));

    if (dash && this.dashCooldown <= 0 && !this.airDashUsed) {
      this.dashTime = P.dashDuration;
      this.dashCooldown = P.dashCooldown;
      this.airDashUsed = !onGround;
      audio.play(`d-${this.weapon}` as Sfx);
      this.poseTime = 0;
      this.trailClock = 0;
      if (this.weapon === "blaster") {
        const fx = this.scene.add.sprite(this.x - this.facing * 30, this.y, "dash-fx").setDepth(9).setFlipX(this.facing < 0);
        fx.play("dash-fx").once("animationcomplete", () => fx.destroy());
      }
    }
    if (this.dashTime > 0) {
      body.setVelocity(this.facing * P.dashSpeed, 0);
      this.trailClock -= delta;
      if (this.trailClock <= 0) {
        this.trailClock = 45;
        this.afterimage();
        dashTrail(this.scene, this.weapon, this.x, this.y - 6, this.facing);
      }
      return;
    }

    if (this.wallLock <= 0) {
      const slow = this.frozen > 0 ? 0.45 : 1;
      const target = direction * P.speed * slow * (this.speed > 0 ? 1.45 : 1) + ground.conveyor + ground.wind;
      // Di es, kecepatan berubah perlahan.
      const grip = ground.ice && onGround ? 0.05 : 1;
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, target, grip));
    }
    if (this.lungeTime > 0) body.setVelocityX(this.facing * 300);
    if (this.wallSliding) body.setVelocityY(Math.min(body.velocity.y, P.wallSlideSpeed));

    if (this.buffer > 0) {
      if (this.coyote > 0) {
        this.jump(P.jumpVelocity);
      } else if (body.blocked.left || body.blocked.right) {
        this.facing = body.blocked.left ? 1 : -1;
        this.wallLock = P.wallJumpLockMs;
        body.setVelocityX(this.facing * P.wallJumpPush);
        this.airJumped = false;
        this.jump(P.jumpVelocity);
      } else if (!this.airJumped) {
        // Tekan kedua di udara: lompatan ganda.
        this.airJumped = true;
        this.jump(P.airJumpVelocity);
      } else if (this.canHover()) {
        // Tekan berikutnya menyalakan atau mematikan melayang, tanpa perlu menahan tombol.
        this.hovering = !this.hovering;
        this.buffer = 0;
      }
    }

    if (this.spirit > 0 && !onGround) this.airJumped = false;
    this.hover(delta, (this.hovering || (this.spirit > 0 && input.isDown("jump"))) && !onGround);
  }

  private canHover(): boolean {
    return this.weapon === "aero" || this.weapon === "nebula" || this.omega > 0 || this.spirit > 0;
  }

  private jump(velocity: number): void {
    this.actor.body.setVelocityY(velocity);
    this.buffer = 0;
    this.coyote = 0;
    this.wasGrounded = false;
    audio.play("jump");
    this.dust();
  }

  private hover(delta: number, wants: boolean): void {
    const body = this.actor.body;
    const wings = this.weapon === "nebula" || this.omega > 0 || this.spirit > 0;
    const glide = this.weapon === "aero";
    if (!wants || (!wings && !glide) || body.velocity.y < -240) return;
    const free = this.omega > 0 || this.spirit > 0;
    const rate = free ? 0 : wings ? 10 : 7;
    if ((!free && this.flight >= 2400) || this.energy < (rate * delta) / 1000) return;
    this.flight += delta;
    this.energy -= (rate * delta) / 1000;
    this.flying = true;
    if (wings) body.setVelocityY(Phaser.Math.Linear(body.velocity.y, P.flyRise, 0.14));
    else body.setVelocityY(Math.min(body.velocity.y, P.hoverFall));
  }

  boost(): void {
    if (!this.grounded) this.actor.body.setVelocityY(Math.min(this.actor.body.velocity.y, -260));
  }

  private dust(): void {
    for (const side of [-1, 1]) {
      const puff = this.scene.add.circle(this.x + side * 10, this.actor.body.bottom - 3, 5, 0xe2e8f0, 0.8).setDepth(9);
      this.scene.tweens.add({ targets: puff, x: puff.x + side * 18, alpha: 0, scale: 0.3, duration: 260, onComplete: () => puff.destroy() });
    }
  }

  private afterimage(): void {
    const ghost = this.scene.add.sprite(this.sprite.x, this.sprite.y, this.sprite.texture.key, this.sprite.frame.name)
      .setOrigin(this.sprite.originX, this.sprite.originY).setFlipX(this.sprite.flipX).setAlpha(0.45).setTint(WEAPONS[this.weapon].color).setDepth(8);
    this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 220, onComplete: () => ghost.destroy() });
  }

  lunge(ms: number): void {
    if (this.grounded) this.lungeTime = ms;
  }

  /** Pecah menjadi butiran; badan fisika dimatikan. */
  explode(): void {
    this.dead = true;
    this.bursting = false;
    this.actor.body.setVelocity(0, 0);
    this.actor.body.enable = false;
    this.sprite.setVisible(false);
    this.gear.clear();
    shatter(this.scene, this.weapon, this.x, this.y - 6);
    audio.play("death");
  }

  pose(key: string, ms: number): void {
    this.poseTime = ms;
    this.play(key, false);
  }

  hold(key: string, ms: number): void {
    this.poseTime = ms;
    this.play(key, false);
  }

  damage(amount: number, fromX: number): boolean {
    if (this.invulnerable > 0 || this.dashTime > 0 || this.hp <= 0 || this.spirit > 0) return false;
    // Mode pertahanan mengurangi separuh, dibulatkan ke atas.
    const real = this.shield > 0 || this.omega > 0 || this.giant > 0 ? Math.ceil(amount / 2) : amount;
    this.hp = Math.max(0, this.hp - real);
    this.invulnerable = P.invulnerabilityMs;
    this.hurtTime = 200;
    this.actor.body.setVelocity(this.x < fromX ? -220 : 220, -260);
    this.hovering = false;
    audio.play("hurt");
    const flash = this.scene.add.sprite(this.x, this.y, "damage-fx").setDepth(12);
    flash.play("damage-fx").once("animationcomplete", () => flash.destroy());
    return true;
  }

  /** Dipanggil setelah langkah fisika agar sprite tidak tertinggal. */
  sync(): void {
    if (this.dead) return;
    const slash = this.sprite.frame.width === 144;
    this.sprite.setOrigin(0.5, slash ? 107 / 112 : 91 / 96);
    this.sprite.setPosition(this.actor.x, this.actor.body.bottom);
    // Ukuran raksasa hanya tampilan, agar badan fisika tidak tersangkut.
    this.sprite.setScale(Phaser.Math.Linear(this.sprite.scaleX, this.giant > 0 ? 1.65 : 1, 0.15));
    this.sprite.setFlipX((this.wallSliding ? -this.facing : this.facing) < 0);
    this.drawGear();
  }

  /** Perlengkapan bentuk armor: sayap, perisai, dan inti berwarna senjata. */
  private drawGear(): void {
    const g = this.gear;
    const x = this.actor.x;
    const y = this.actor.y;
    const color = this.omega > 0 ? 0xef4444 : WEAPONS[this.weapon].color;
    g.clear();
    if (this.weapon === "aero" || this.weapon === "nebula" || this.omega > 0 || this.spirit > 0) {
      const flap = Math.sin(this.clock / (this.flying ? 60 : 220)) * (this.flying ? 12 : 4);
      const back = -this.facing;
      g.fillStyle(color, this.flying ? 0.95 : 0.75).lineStyle(2, 0x0f172a, 1);
      for (const [dy, len] of [[-18, 40], [-6, 30]]) {
        g.fillTriangle(x + back * 6, y + dy, x + back * len, y + dy - 14 - flap, x + back * (len - 8), y + dy + 6);
        g.strokeTriangle(x + back * 6, y + dy, x + back * len, y + dy - 14 - flap, x + back * (len - 8), y + dy + 6);
      }
    }
    if (this.weapon !== "blaster") {
      for (let i = 0; i < 3; i += 1) {
        const angle = this.clock / 350 + (i * Math.PI * 2) / 3;
        g.fillStyle(color, 0.9).fillCircle(x + Math.cos(angle) * 30, y - 6 + Math.sin(angle) * 10, this.weapon === "titan" ? 5 : 3);
      }
    }
    if (this.shield > 0) {
      g.lineStyle(3, 0x84cc16, this.shield < 900 && this.clock % 200 < 100 ? 0.3 : 0.9).strokeCircle(x, y - 4, 44);
      g.fillStyle(0x84cc16, 0.14).fillCircle(x, y - 4, 44);
    }
  }

  animate(): void {
    const body = this.actor.body;
    this.sprite.setAlpha(this.invulnerable > 0 && Math.floor(this.invulnerable / 90) % 2 ? 0.45 : 1);
    this.sprite.setTint(this.frozen > 0 ? 0x93c5fd : this.spirit > 0 ? 0xddd6fe : this.speed > 0 ? 0xbae6fd : 0xffffff);
    if (this.spirit > 0) this.sprite.setAlpha(0.65);
    // Petir berkedip seolah berpindah tempat saat dash.
    if (this.dashTime > 0 && this.weapon === "thunder") this.sprite.setAlpha(Math.floor(this.dashTime / 35) % 2 ? 0.1 : 0.8);
    if (this.hurtTime > 0) { this.play("hero-hurt"); return; }
    if (this.dashTime > 0) { this.play(DASH_POSE[this.weapon] ?? "hero-dash"); return; }
    if (this.poseTime > 0) return;
    if (this.bursting) {
      this.play(this.grounded && Math.abs(body.velocity.x) > 40 ? "guardian-runburst" : "guardian-burst");
      return;
    }
    if (this.climbing) { this.play("hero-run"); return; }
    if (this.wallSliding) { this.sprite.anims.stop(); this.sprite.setTexture(formKey(this.scene, "guardian-wall", this.weapon)); return; }
    if (!this.grounded) this.play(body.velocity.y < 0 ? "hero-jump" : "hero-fall");
    else this.play(Math.abs(body.velocity.x) > 40 ? "hero-run" : "hero-idle");
  }
}
