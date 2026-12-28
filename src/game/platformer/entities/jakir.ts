import type Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";

/** JAKIR tidak punya badan fisika, jadi tidak pernah menghalangi pemain atau peluru. */
export class Jakir {
  private sprite: Phaser.GameObjects.Sprite;

  constructor(private scene: Phaser.Scene) {
    this.sprite = scene.add.sprite(0, 0, "jakir-idle").setDepth(9).setVisible(false);
  }

  appear(x: number, feet: number, faceRight: boolean): void {
    this.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setOrigin(0.5, 91 / 96).setPosition(x, feet).setFlipX(!faceRight).setVisible(true).setAlpha(1);
    this.sprite.play("jakir-idle");
  }

  leave(): void {
    if (!this.sprite.visible) return;
    this.scene.tweens.add({
      targets: this.sprite, alpha: 0, x: this.sprite.x - 60, duration: 350,
      onComplete: () => this.sprite.setVisible(false),
    });
  }

  strike(fromX: number, toX: number): void {
    this.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setVisible(true).setAlpha(1).setOrigin(0.5, 107 / 112).setFlipX(toX < fromX);
    this.sprite.setPosition(fromX, CFG.groundY).play("jakir-slash");
    this.scene.tweens.add({
      targets: this.sprite, x: toX, duration: 450, ease: "Cubic.easeOut",
      onComplete: () => this.scene.tweens.add({ targets: this.sprite, alpha: 0, duration: 200, onComplete: () => this.sprite.setVisible(false) }),
    });
  }
}
