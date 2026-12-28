import type Phaser from "phaser";

/** Badan fisika tak terlihat, dipisah dari sprite agar ukuran frame tidak menggeser hitbox. */
export type Actor = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body };

export function createActor(scene: Phaser.Scene, x: number, bottom: number, w: number, h: number): Actor {
  const rect = scene.add.rectangle(x, bottom - h / 2, w, h, 0x000000, 0);
  scene.physics.add.existing(rect);
  return rect as Actor;
}
