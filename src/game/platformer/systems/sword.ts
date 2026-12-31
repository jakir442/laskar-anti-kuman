import Phaser from "phaser";
import { WEAPONS } from "../data/weapons";
import type { Enemy } from "../entities/enemy";
import type { Player } from "../entities/player";
import type { WeaponId } from "../types";
import { audio } from "./audio";

type Element = Exclude<WeaponId, "sword">;
type Style = "slash" | "up" | "thrust" | "spin" | "smash" | "flurry";

export type SwordHooks = {
  area(box: Phaser.Geom.Rectangle, damage: number, element: WeaponId, each?: (enemy: Enemy) => void): void;
  cut(box: Phaser.Geom.Rectangle): void;
  projectile(key: string, element: WeaponId, x: number, y: number, vx: number, vy: number, damage: number): void;
  cloud(x: number, y: number): void;
  chain(): void;
};

/** back/front: jangkauan ke belakang dan depan; top/h: tinggi kotak serang relatif pemain. */
const STYLES: Record<Style, { pose: string; ms: number; back: number; front: number; top: number; h: number; damage: number }> = {
  slash: { pose: "guardian-slash", ms: 230, back: 8, front: 92, top: -58, h: 96, damage: 3 },
  up: { pose: "guardian-slash2", ms: 240, back: 8, front: 84, top: -110, h: 148, damage: 3 },
  thrust: { pose: "guardian-thrust", ms: 240, back: 0, front: 146, top: -30, h: 48, damage: 4 },
  spin: { pose: "guardian-spin", ms: 300, back: 100, front: 100, top: -76, h: 128, damage: 5 },
  smash: { pose: "guardian-smash", ms: 340, back: 10, front: 112, top: -92, h: 130, damage: 5 },
  flurry: { pose: "guardian-flurry", ms: 300, back: 0, front: 120, top: -44, h: 74, damage: 4 },
};

/** Tiap elemen punya urutan jurus, bobot, dan efek pamungkasnya sendiri. */
export const BLADES: Record<Element, { name: string; combo: Style[]; power: number; finisher: string }> = {
  blaster: { name: "Bilah Cahaya", combo: ["slash", "up", "thrust", "spin"], power: 1, finisher: "Putaran Cahaya" },
  aero: { name: "Bilah Angin", combo: ["up", "slash", "up", "spin"], power: 0.9, finisher: "Sabit Angin" },
  pulse: { name: "Bilah Pulsa", combo: ["thrust", "slash", "thrust", "smash"], power: 1, finisher: "Gelombang Denyut" },
  shield: { name: "Bilah Penjaga", combo: ["slash", "thrust", "smash", "spin"], power: 0.9, finisher: "Benteng Putar" },
  inferno: { name: "Bilah Bara", combo: ["slash", "up", "flurry", "smash"], power: 1.15, finisher: "Hantaman Lahar" },
  cryo: { name: "Bilah Beku", combo: ["thrust", "flurry", "up", "spin"], power: 0.9, finisher: "Pusaran Salju" },
  thunder: { name: "Bilah Petir", combo: ["flurry", "thrust", "flurry", "thrust"], power: 0.9, finisher: "Tombak Guntur" },
  titan: { name: "Pedang Raksasa", combo: ["smash", "up", "smash", "spin"], power: 1.6, finisher: "Belah Bumi" },
  toxic: { name: "Sabit Penuai", combo: ["slash", "spin", "up", "flurry"], power: 1, finisher: "Kabut Penuai" },
  nebula: { name: "Bilah Bintang", combo: ["up", "flurry", "up", "spin"], power: 1, finisher: "Tarian Bintang" },
  omega: { name: "Bilah Omega", combo: ["flurry", "up", "smash", "spin"], power: 1.4, finisher: "Penutup Omega" },
};

export class Sword {
  private step = 0;
  private window = 0;

  constructor(private scene: Phaser.Scene, private player: Player, private hooks: SwordHooks) {}

  update(delta: number): void {
    this.window = Math.max(0, this.window - delta);
  }

  strike(active: WeaponId): void {
    if (active === "sword") return;
    const blade = BLADES[active];
    const player = this.player;
    if (this.window <= 0) this.step = 0;
    const airborne = !player.grounded;
    const index = airborne ? 0 : this.step;
    const name: Style = airborne ? "spin" : blade.combo[index];
    const finisher = !airborne && index === blade.combo.length - 1;
    this.step = airborne ? 0 : (index + 1) % blade.combo.length;
    this.window = 800;

    const style = STYLES[name];
    const color = WEAPONS[active].color;
    const reach = player.giant > 0 ? 1.5 : 1;
    const dir = player.facing;
    player.pose(style.pose, style.ms);
    audio.play(`sw-${active}-${finisher ? 2 : name === "smash" || name === "flurry" ? 1 : 0}`);
    if (name === "thrust" || name === "flurry") player.lunge(110);

    const width = (style.back + style.front) * reach;
    const left = dir > 0 ? player.x - style.back * reach : player.x - style.front * reach;
    const box = new Phaser.Geom.Rectangle(left, player.y + style.top * reach, width, style.h * reach);
    const damage = Math.round(style.damage * blade.power);
    const each = (enemy: Enemy) => {
      if (active === "cryo") enemy.frozen = enemy.kind === "elite" ? 600 : 1600;
      if (active === "toxic") enemy.slowed = 2500;
    };
    this.hooks.area(box, damage, active === "blaster" ? "sword" : active, each);
    this.hooks.cut(box);
    this.trail(name, color, dir, reach);
    if (finisher) this.finish(active, blade.finisher, damage, color);
  }

  /** Lengkung tebasan berwarna elemen. */
  private trail(style: Style, color: number, dir: 1 | -1, reach: number): void {
    const { x, y } = this.player;
    const g = this.scene.add.graphics().setDepth(11).setPosition(x, y - 6).setScale(dir * reach, reach);
    const arc = (radius: number, from: number, to: number, width: number) => {
      g.lineStyle(width, color, 0.75).beginPath().arc(0, 0, radius, Phaser.Math.DegToRad(from), Phaser.Math.DegToRad(to)).strokePath();
      g.lineStyle(3, 0xffffff, 0.9).beginPath().arc(0, 0, radius + width / 3, Phaser.Math.DegToRad(from), Phaser.Math.DegToRad(to)).strokePath();
    };
    if (style === "slash") arc(58, -80, 55, 12);
    if (style === "up") arc(66, -105, 70, 10);
    if (style === "spin") arc(74, 0, 360, 9);
    if (style === "smash") arc(76, -100, 60, 20);
    if (style === "thrust" || style === "flurry") {
      for (const dy of style === "flurry" ? [-22, -4, 14, 28] : [0, 10]) {
        g.fillStyle(color, 0.8).fillTriangle(20, dy - 5, style === "thrust" ? 150 : 118, dy, 20, dy + 5);
      }
    }
    this.scene.tweens.add({ targets: g, alpha: 0, scaleY: g.scaleY * 1.15, duration: 220, onComplete: () => g.destroy() });
  }

  private finish(element: Element, name: string, damage: number, color: number): void {
    const { player, hooks, scene } = this;
    const { x, y } = player;
    const dir = player.facing;
    const ring = (radius: number) => {
      const item = scene.add.circle(x, y - 6, 20).setStrokeStyle(8, color).setDepth(11);
      scene.tweens.add({ targets: item, scale: radius / 20, alpha: 0, duration: 340, onComplete: () => item.destroy() });
      hooks.area(new Phaser.Geom.Rectangle(x - radius, y - radius, radius * 2, radius + 50), damage, element);
    };
    const text = scene.add.text(x, y - 90, name, { fontSize: "18px", fontStyle: "bold", color: "#ffffff", stroke: "#0f172a", strokeThickness: 5 }).setOrigin(0.5).setDepth(15);
    scene.tweens.add({ targets: text, y: y - 125, alpha: 0, duration: 800, onComplete: () => text.destroy() });
    if (element === "aero") hooks.projectile("shot-gust", element, x + dir * 50, y - 10, dir * 620, 0, damage);
    if (element === "pulse") ring(150);
    if (element === "shield") { player.shield = Math.max(player.shield, 2000); ring(90); }
    if (element === "inferno") {
      const fx = scene.add.sprite(x + dir * 90, y, "explosion").setDepth(12).setScale(1.6).setTint(color).play("explosion");
      fx.once("animationcomplete", () => fx.destroy());
      hooks.area(new Phaser.Geom.Rectangle(x + dir * 90 - 80, y - 70, 160, 130), damage, element);
    }
    if (element === "cryo") ring(130);
    if (element === "thunder") hooks.chain();
    if (element === "titan") {
      scene.cameras.main.shake(180, 0.008);
      for (const way of [-1, 1]) hooks.projectile("shot-gust", element, x + way * 40, y + 20, way * 460, 0, damage);
    }
    if (element === "toxic") hooks.cloud(x + dir * 80, y - 10);
    if (element === "nebula") for (const vy of [-160, 0, 160]) hooks.projectile("shot-star", element, x + dir * 40, y - 8, dir * 480, vy, 2);
    if (element === "omega") { ring(160); for (const vy of [-140, 140]) hooks.projectile("shot-star", element, x, y - 8, dir * 500, vy, 3); }
    if (element === "blaster") ring(100);
  }
}
