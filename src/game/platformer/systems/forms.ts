import Phaser from "phaser";
import { WEAPONS } from "../data/weapons";
import type { WeaponId } from "../types";

/** Membuat varian warna armor saat runtime: bagian mint pada sprite diganti warna senjata. */
export function formKey(scene: Phaser.Scene, key: string, weapon: WeaponId): string {
  if (weapon === "blaster" || weapon === "sword") return key;
  const name = `${key}~${weapon}`;
  if (scene.textures.exists(name)) return name;

  const source = scene.textures.get(key);
  const image = source.getSourceImage() as HTMLImageElement;
  const canvas = scene.textures.createCanvas(name, image.width, image.height);
  if (!canvas) return key;
  canvas.context.drawImage(image, 0, 0);
  const pixels = canvas.context.getImageData(0, 0, image.width, image.height);
  const data = pixels.data;
  const target = Phaser.Display.Color.IntegerToColor(WEAPONS[weapon].color);
  const targetHue = Phaser.Display.Color.RGBToHSV(target.red, target.green, target.blue).h;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const hsv = Phaser.Display.Color.RGBToHSV(data[i], data[i + 1], data[i + 2]);
    // Hanya rona mint/teal; kulit, syal, dan garis tepi tetap.
    const blade = key.startsWith("guardian-") && hsv.h > 0.53 && hsv.h < 0.58 && hsv.s > 0.15 && hsv.s < 0.62 && hsv.v > 0.9;
    if ((hsv.s > 0.3 && hsv.h > 0.38 && hsv.h < 0.49) || blade) {
      const next = Phaser.Display.Color.HSVToRGB(targetHue, hsv.s, Math.min(1, hsv.v * 1.08)) as Phaser.Types.Display.ColorObject;
      data[i] = next.r;
      data[i + 1] = next.g;
      data[i + 2] = next.b;
    }
  }
  canvas.context.putImageData(pixels, 0, 0);
  canvas.refresh();
  for (const frame of source.getFrameNames()) {
    const item = source.get(frame);
    canvas.add(Number.isNaN(Number(frame)) ? frame : Number(frame), 0, item.cutX, item.cutY, item.cutWidth, item.cutHeight);
  }
  const animation = scene.anims.get(key);
  if (animation) {
    scene.anims.create({
      key: name,
      frames: animation.frames.map((frame) => ({ key: name, frame: frame.textureFrame })),
      frameRate: animation.frameRate,
      repeat: animation.repeat,
    });
  }
  return name;
}
