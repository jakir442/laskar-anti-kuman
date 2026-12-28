import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import type { InputManager } from "../systems/input";
import { createActor, type Actor } from "./actor";

export class Player {
  readonly actor: Actor;
  readonly sprite: Phaser.GameObjects.Sprite;
  facing: 1 | -1 = 1;
  hp: number = CFG.player.maxHealth;
  energy: number = CFG.player.maxEnergy;
  invulnerable = 0;
  dashTime = 0;
  private dashCooldown = 0;
  private wallLock = 0;
  private hurtTime = 0;
  private poseTime = 0;
  private airDashUsed = false;
  wallSliding = false;

  constructor(private scene: Phaser.Scene, x: number) {
    this.actor = createActor(scene, x, CFG.groundY, 28, 62);
    this.actor.body.setGravityY(CFG.gravity).setMaxVelocityY(800);
    this.sprite = scene.add.sprite(x, CFG.groundY, "hero-idle").setDepth(10);
    this.sync();
  }

  get x(): number { return this.actor.x; }
  get y(): number { return this.actor.y; }

  update(delta: number, input: InputManager): void {
    const body = this.actor.body;
    const onGround = body.blocked.down || body.touching.down;
    this.invulnerable = Math.max(0, this.invulnerable - delta);
    this.dashTime = Math.max(0, this.dashTime - delta);
    this.dashCooldown = Math.max(0, this.dashCooldown - delta);
    this.wallLock = Math.max(0, this.wallLock - delta);
    this.hurtTime = Math.max(0, this.hurtTime - delta);
    this.poseTime = Math.max(0, this.poseTime - delta);
    this.energy = Math.min(CFG.player.maxEnergy, this.energy + (CFG.player.energyPerSecond * delta) / 1000);
    if (onGround) this.airDashUsed = false;

    const direction = (input.isDown("right") ? 1 : 0) - (input.isDown("left") ? 1 : 0);
    const jump = input.consume("jump");
    const dash = input.consume("dash");

    if (this.hurtTime > 0) return;

    if (direction !== 0 && this.wallLock <= 0 && this.dashTime <= 0) this.facing = direction > 0 ? 1 : -1;

    this.wallSliding = !onGround && body.velocity.y > 0 &&
      ((direction < 0 && body.blocked.left) || (direction > 0 && body.blocked.right));

    if (dash && this.dashCooldown <= 0 && !this.airDashUsed) {
      this.dashTime = CFG.player.dashDuration;
      this.dashCooldown = CFG.player.dashCooldown;
      this.airDashUsed = !onGround;
      const fx = this.scene.add.sprite(this.x - this.facing * 30, this.y, "dash-fx").setDepth(9).setFlipX(this.facing < 0);
      fx.play("dash-fx").once("animationcomplete", () => fx.destroy());
    }

    if (this.dashTime > 0) {
      body.setVelocity(this.facing * CFG.player.dashSpeed, 0);
      return;
    }

    if (this.wallLock <= 0) body.setVelocityX(direction * CFG.player.speed);
    if (this.wallSliding) body.setVelocityY(Math.min(body.velocity.y, CFG.player.wallSlideSpeed));

    if (jump) {
      if (onGround) {
        body.setVelocityY(CFG.player.jumpVelocity);
      } else if (body.blocked.left || body.blocked.right) {
        this.facing = body.blocked.left ? 1 : -1;
        this.wallLock = CFG.player.wallJumpLockMs;
        body.setVelocity(this.facing * CFG.player.wallJumpPush, CFG.player.jumpVelocity);
      }
    }
    // Lompatan pendek bila tombol dilepas lebih cepat.
    if (body.velocity.y < -250 && !input.isDown("jump") && this.wallLock <= 0) body.setVelocityY(body.velocity.y * 0.85);
  }

  pose(key: "hero-shoot" | "guardian-slash", ms: number): void {
    this.poseTime = ms;
    this.sprite.play(key);
  }

  damage(amount: number, fromX: number): boolean {
    if (this.invulnerable > 0 || this.dashTime > 0 || this.hp <= 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnerable = CFG.player.invulnerabilityMs;
    this.hurtTime = 220;
    this.actor.body.setVelocity(this.x < fromX ? -220 : 220, -260);
    return true;
  }

  /** Dipanggil setelah langkah fisika agar sprite tidak tertinggal. */
  sync(): void {
    const slash = this.sprite.texture.key === "guardian-slash";
    this.sprite.setOrigin(0.5, slash ? 107 / 112 : 91 / 96);
    this.sprite.setPosition(this.actor.x, this.actor.body.bottom);
    this.sprite.setFlipX((this.wallSliding ? -this.facing : this.facing) < 0);
  }

  animate(): void {
    const body = this.actor.body;
    this.sprite.setAlpha(this.invulnerable > 0 && Math.floor(this.invulnerable / 90) % 2 ? 0.45 : 1);
    if (this.hurtTime > 0) { this.sprite.play("hero-hurt", true); return; }
    if (this.poseTime > 0) return;
    if (this.dashTime > 0) { this.sprite.play("hero-dash", true); return; }
    if (this.wallSliding) { this.sprite.anims.stop(); this.sprite.setTexture("guardian-wall"); return; }
    if (!body.blocked.down && !body.touching.down) {
      this.sprite.play(body.velocity.y < 0 ? "hero-jump" : "hero-fall", true);
    } else {
      this.sprite.play(Math.abs(body.velocity.x) > 5 ? "hero-run" : "hero-idle", true);
    }
  }
}
