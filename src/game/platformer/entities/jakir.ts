import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { audio } from "../systems/audio";

export type TempestHooks = {
  /** share: porsi total damage jurus untuk tahap ini. */
  strike(share: number): void;
  shake(power: number): void;
};

/** JAKIR tidak punya badan fisika, jadi tidak pernah menghalangi pemain atau peluru. */
export class Jakir {
  private sprite: Phaser.GameObjects.Sprite;
  busy = false;

  constructor(private scene: Phaser.Scene) {
    this.sprite = scene.add.sprite(0, 0, "jakir-idle").setDepth(9).setVisible(false);
  }

  private show(x: number, y: number, key: string, faceRight: boolean): void {
    this.scene.tweens.killTweensOf(this.sprite);
    const wide = key === "jakir-slash" || key === "jakir-ult";
    this.sprite.setOrigin(0.5, wide ? 107 / 112 : 91 / 96).setPosition(x, y).setFlipX(!faceRight).setVisible(true).setAlpha(1);
    this.sprite.play(key);
  }

  appear(x: number, feet: number, faceRight: boolean): void {
    if (this.busy) return;
    this.show(x - (faceRight ? 80 : -80), feet, "jakir-run", faceRight);
    this.scene.tweens.add({ targets: this.sprite, x, duration: 280, onComplete: () => this.sprite.play("jakir-idle") });
    this.sprite.setPosition(x, feet).play("jakir-idle");
  }

  cheer(x: number, feet: number, faceRight: boolean): void {
    this.show(x, feet, "jakir-victory", faceRight);
  }

  leave(): void {
    if (this.busy || !this.sprite.visible) return;
    this.sprite.play("jakir-jump");
    this.scene.tweens.add({
      targets: this.sprite, alpha: 0, y: this.sprite.y - 90, duration: 350,
      onComplete: () => this.sprite.setVisible(false),
    });
  }

  private ghost(x: number, y: number, faceRight: boolean, delay: number): void {
    this.scene.time.delayedCall(delay, () => {
      const copy = this.scene.add.sprite(x, y, "jakir-slash").setOrigin(0.5, 107 / 112).setFlipX(!faceRight).setDepth(13).setAlpha(0.85).setTint(0xff6b6b);
      copy.play("jakir-slash");
      this.scene.tweens.add({ targets: copy, x: x + (faceRight ? 90 : -90), alpha: 0, duration: 420, onComplete: () => copy.destroy() });
    });
  }

  private blade(x1: number, y1: number, x2: number, y2: number): Phaser.GameObjects.Graphics {
    const g = this.scene.add.graphics().setDepth(14);
    g.lineStyle(16, 0xef4444, 0.55).lineBetween(x1, y1, x2, y2);
    g.lineStyle(5, 0xfff1f2, 1).lineBetween(x1, y1, x2, y2);
    this.scene.tweens.add({ targets: g, alpha: 0.35, duration: 260 });
    audio.play("jakir-slash");
    return g;
  }

  /** JAKIR: Crimson Blade Tempest. */
  tempest(hooks: TempestHooks): void {
    if (this.busy) return;
    this.busy = true;
    const view = this.scene.cameras.main.worldView;
    const cx = view.centerX;
    const cy = view.centerY + 40;
    const lines: Phaser.GameObjects.Graphics[] = [];
    const at = (ms: number, action: () => void) => this.scene.time.delayedCall(ms, action);

    // 1. Mengumpulkan energi.
    this.show(cx - 220, CFG.groundY, "jakir-ult", true);
    audio.play("jakir-charge");
    for (let i = 0; i < 16; i += 1) {
      const angle = (Math.PI * 2 * i) / 16;
      const dot = this.scene.add.circle(cx - 220 + Math.cos(angle) * 110, CFG.groundY - 45 + Math.sin(angle) * 110, 6, 0xef4444).setDepth(13);
      this.scene.tweens.add({ targets: dot, x: cx - 220, y: CFG.groundY - 45, scale: 0.2, delay: i * 14, duration: 320, onComplete: () => dot.destroy() });
    }
    // 2. Bayangan energi.
    at(520, () => {
      this.sprite.setVisible(false);
      this.ghost(cx - 300, cy + 50, true, 0);
      this.ghost(cx + 300, cy - 40, false, 140);
      this.ghost(cx - 180, cy - 90, true, 280);
      this.ghost(cx + 200, cy + 90, false, 420);
    });
    // 3. Tebasan horizontal, vertikal, diagonal, melingkar.
    at(620, () => { lines.push(this.blade(view.x, cy, view.right, cy)); hooks.strike(0.13); });
    at(820, () => { lines.push(this.blade(cx, view.y + 40, cx, CFG.groundY)); hooks.strike(0.13); });
    at(1020, () => { lines.push(this.blade(cx - 320, cy - 190, cx + 320, cy + 130)); hooks.strike(0.12); });
    at(1180, () => { lines.push(this.blade(cx + 320, cy - 190, cx - 320, cy + 130)); hooks.strike(0.12); });
    at(1380, () => {
      const ring = this.scene.add.circle(cx, cy - 30, 190).setStrokeStyle(12, 0xef4444, 0.9).setDepth(14).setScale(0.2);
      this.scene.tweens.add({ targets: ring, scale: 1.1, angle: 180, duration: 320, onComplete: () => ring.destroy() });
      audio.play("jakir-slash");
      hooks.strike(0.15);
      hooks.shake(0.006);
    });
    // 4-5. Semua tebasan menyatu lalu meledak.
    at(1750, () => {
      for (const line of lines) {
        this.scene.tweens.add({ targets: line, alpha: 0, scaleX: 0.1, scaleY: 0.1, x: cx * 0.9, y: (cy - 30) * 0.9, duration: 260, onComplete: () => line.destroy() });
      }
    });
    at(2040, () => {
      const wave = this.scene.add.circle(cx, cy - 30, 60, 0xef4444, 0.75).setStrokeStyle(10, 0xfff1f2).setDepth(15);
      this.scene.tweens.add({ targets: wave, scale: 9, alpha: 0, duration: 480, ease: "Cubic.easeOut", onComplete: () => wave.destroy() });
      for (let i = 0; i < 24; i += 1) {
        const angle = (Math.PI * 2 * i) / 24;
        const spark = this.scene.add.rectangle(cx, cy - 30, 14, 5, i % 2 ? 0xfca5a5 : 0x5eead4).setAngle((angle * 180) / Math.PI).setDepth(15);
        this.scene.tweens.add({ targets: spark, x: cx + Math.cos(angle) * 420, y: cy - 30 + Math.sin(angle) * 300, alpha: 0, duration: 520, onComplete: () => spark.destroy() });
      }
      this.scene.cameras.main.flash(180, 255, 120, 120);
      audio.play("jakir-impact");
      hooks.shake(0.012);
      hooks.strike(0.35);
      this.show(cx - 160, CFG.groundY, "jakir-victory", true);
    });
    at(2600, () => {
      this.busy = false;
      this.leave();
    });
  }
}
