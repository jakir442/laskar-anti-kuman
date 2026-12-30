import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { WEAPONS } from "../data/weapons";
import type { Boss, ShotOptions } from "../entities/boss";
import type { Enemy } from "../entities/enemy";
import type { Player } from "../entities/player";
import type { WeaponId } from "../types";
import { muzzle } from "./armor-effects";
import { audio, type Sfx } from "./audio";
import type { World } from "./hazards";
import type { WeaponInventory } from "./weapon-system";

type Shot = {
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  vy: number;
  life: number;
  w: number;
  h: number;
  weapon: WeaponId | null;
  damage: number;
  pierce: boolean;
  solid: boolean;
  destructible: boolean;
  homing: boolean;
  gravity: number;
  grow: number;
  explode: boolean;
  puddle: boolean;
  falling: boolean;
  hit: Set<object>;
};

type Cloud = { view: Phaser.GameObjects.Arc; x: number; y: number; r: number; life: number; tick: number; damage: number };

export type CombatHooks = {
  player: Player;
  world: World;
  enemies(): Enemy[];
  boss(): Boss | null;
  bossResult(result: "phase" | "dead"): void;
  killed(enemy: Enemy): void;
  toast(message: string): void;
};

const overlaps = Phaser.Geom.Intersects.RectangleToRectangle;

/** Rentetan saat tombol tembak ditahan. */
const HOLD: Record<Exclude<WeaponId, "sword">, { cooldown: number; cost: number }> = {
  blaster: { cooldown: 120, cost: 0 }, aero: { cooldown: 230, cost: 1.4 }, pulse: { cooldown: 340, cost: 2.2 },
  shield: { cooldown: 260, cost: 1 }, inferno: { cooldown: 320, cost: 2.4 }, cryo: { cooldown: 250, cost: 1.6 },
  thunder: { cooldown: 290, cost: 2 }, titan: { cooldown: 520, cost: 3 }, toxic: { cooldown: 420, cost: 2.4 },
  nebula: { cooldown: 250, cost: 1.6 }, omega: { cooldown: 190, cost: 1.5 },
};

type SwordStyle = "guardian-slash" | "guardian-slash2" | "guardian-thrust" | "guardian-spin";
/** back/front: jangkauan ke belakang dan depan; top/h: tinggi kotak serang relatif pemain. */
const SWORD: { pose: SwordStyle; sound: Sfx; ms: number; back: number; front: number; top: number; h: number; damage: number; name: string }[] = [
  { pose: "guardian-slash", sound: "slash", ms: 230, back: 8, front: 92, top: -58, h: 96, damage: 3, name: "Tebas" },
  { pose: "guardian-slash2", sound: "s-up", ms: 240, back: 8, front: 84, top: -110, h: 148, damage: 3, name: "Tebas naik" },
  { pose: "guardian-thrust", sound: "s-thrust", ms: 250, back: 0, front: 146, top: -30, h: 48, damage: 4, name: "Tusukan" },
  { pose: "guardian-spin", sound: "s-spin", ms: 300, back: 100, front: 100, top: -76, h: 128, damage: 5, name: "Putaran" },
];

export class Combat {
  private shots: Shot[] = [];
  private clouds: Cloud[] = [];
  ultimate = 0;
  private omegaShot = 0;
  private combo = 0;
  private comboTime = 0;
  private warned = false;

  constructor(private scene: Phaser.Scene, private weapons: WeaponInventory, private hooks: CombatHooks) {}

  get count(): number { return this.shots.length; }

  charge(amount: number): void {
    const before = this.ultimate;
    this.ultimate = Math.min(CFG.ultimate.max, this.ultimate + amount);
    if (before < CFG.ultimate.max && this.ultimate >= CFG.ultimate.max) {
      audio.play("unlock");
      this.hooks.toast("Overdrive siap!");
    }
  }

  damageEnemy(enemy: Enemy, damage: number, charge = true): void {
    if (!enemy.alive) return;
    if (charge) this.charge(Math.min(damage, enemy.hp) * CFG.ultimate.perDamage);
    if (!enemy.hit(damage)) return;
    if (charge) this.charge(CFG.ultimate.perKill);
    audio.play("explode");
    this.hooks.killed(enemy);
  }

  /** Mengembalikan true bila kotak mengenai boss atau ilusinya. */
  damageBoss(box: Phaser.Geom.Rectangle | null, damage: number, weapon: WeaponId | "special", charge = true): boolean {
    const boss = this.hooks.boss();
    if (!boss?.active) return false;
    if (box) {
      for (const decoy of boss.decoyBoxes) {
        if (!overlaps(box, decoy.box)) continue;
        decoy.pop();
        this.hooks.toast("Itu hanya ilusi!");
        return true;
      }
      if (boss.hidden || !overlaps(box, boss.hitbox)) return false;
    }
    const result = boss.damage(damage, weapon);
    if (result === "none") return false;
    if (charge) this.charge(damage * CFG.ultimate.perDamage * 0.6);
    if (result === "phase" || result === "dead") this.hooks.bossResult(result);
    return true;
  }

  private area(box: Phaser.Geom.Rectangle, damage: number, weapon: WeaponId, each?: (enemy: Enemy) => void): void {
    for (const enemy of this.hooks.enemies()) {
      if (!enemy.alive || !overlaps(box, enemy.actor.getBounds())) continue;
      each?.(enemy);
      this.damageEnemy(enemy, damage);
    }
    this.damageBoss(box, damage, weapon);
    this.hooks.world.hitBlocks(box, weapon);
  }

  /** Tekan beruntun untuk kombo empat gaya; di udara selalu tebasan putar. */
  slash(): boolean {
    if (this.weapons.use("sword", this.hooks.player.energy) === null) return false;
    const player = this.hooks.player;
    if (this.comboTime <= 0) this.combo = 0;
    const airborne = !player.grounded;
    const style = SWORD[airborne ? 3 : this.combo];
    this.combo = airborne ? 0 : (this.combo + 1) % SWORD.length;
    this.comboTime = 750;
    player.pose(style.pose, style.ms);
    audio.play(style.sound);
    if (style.pose === "guardian-thrust") player.lunge(110);
    const left = player.facing > 0 ? player.x - style.back : player.x - style.front;
    const box = new Phaser.Geom.Rectangle(left, player.y + style.top, style.back + style.front, style.h);
    this.area(box, style.damage, "sword");
    for (const shot of [...this.shots]) if (!shot.weapon && shot.destructible && overlaps(box, this.boxOf(shot))) this.remove(shot, true);
    return true;
  }

  /** Tembakan selama tombol ditahan: irama, suara, dan semburannya berbeda dari sekali tekan. */
  burst(): void {
    const id = this.weapons.active;
    if (id === "sword") return;
    const player = this.hooks.player;
    const rule = HOLD[id];
    if (player.energy < rule.cost) {
      player.bursting = false;
      if (!this.warned) this.hooks.toast("Energi senjata belum cukup");
      this.warned = true;
      return;
    }
    this.warned = false;
    player.bursting = true;
    const cost = this.weapons.useBurst(id, player.energy, rule);
    if (cost === null) return;
    player.energy -= cost;
    const dir = player.facing;
    const x = player.x + dir * 36;
    const y = player.y - 8;
    const color = WEAPONS[id].color;
    const jitter = Phaser.Math.Between(-9, 9);
    const sprite = (key: string) => this.scene.add.sprite(x, y + jitter, key).setFlipX(dir < 0);
    audio.play(`h-${id}` as Sfx);
    muzzle(this.scene, id, x, y, dir);
    switch (id) {
      case "blaster":
        this.friendly(sprite("shot-blaster").play("shot-blaster").setScale(0.75), id, { vx: dir * 760, vy: jitter * 5 });
        break;
      case "aero":
        this.friendly(sprite("shot-aero").play("shot-aero").setScale(0.65), id, { vx: dir * 820, w: 36, h: 22, damage: 1, pierce: true, life: 650 });
        break;
      case "pulse":
        this.friendly(sprite("shot-pulse").setScale(0.4), id, { vx: dir * 520, w: 16, h: 36, damage: 2, pierce: true, solid: false, life: 560 });
        break;
      case "shield":
        player.shield = Math.max(player.shield, 450);
        this.area(new Phaser.Geom.Rectangle(player.x - 56, player.y - 56, 112, 104), 1, id);
        break;
      case "inferno":
        this.friendly(sprite("shot-orb").setTint(color), id, { vx: dir * 540, vy: -150, gravity: 900, w: 22, h: 22, damage: 2, explode: true });
        break;
      case "cryo":
        for (const vy of [-90, 90]) this.friendly(sprite("shot-shard").setTint(color), id, { vx: dir * 640, vy, damage: 1, life: 420, solid: false });
        this.hooks.world.freezeNodes(new Phaser.Geom.Rectangle(dir > 0 ? player.x : player.x - 190, player.y - 110, 190, 150));
        break;
      case "thunder":
        this.thunder();
        break;
      case "titan":
        this.friendly(this.scene.add.sprite(x, player.actor.body.bottom - 16, "shot-gust").setFlipX(dir < 0).setTint(color), id, { vx: dir * 520, w: 44, h: 30, damage: 4, pierce: true, life: 420 });
        break;
      case "toxic": {
        const cx = player.x + dir * (80 + Phaser.Math.Between(0, 90));
        const view = this.scene.add.circle(cx, y + jitter, 36, color, 0.35).setStrokeStyle(3, color).setDepth(11);
        this.clouds.push({ view, x: cx, y: y + jitter, r: 46, life: 900, tick: 0, damage: 1 });
        break;
      }
      case "nebula":
        this.friendly(sprite("shot-star"), id, { vx: dir * 480, vy: jitter * 22, homing: true, life: 1200, w: 22, h: 22, solid: false, damage: 1 });
        break;
      case "omega":
        for (const vy of player.omega > 0 ? [-140, 0, 140] : [jitter * 8]) {
          this.friendly(sprite("shot-star").setTint(0xfca5a5), id, { vx: dir * 660, vy, w: 22, h: 22, pierce: true });
        }
        break;
    }
  }

  private friendly(sprite: Phaser.GameObjects.Sprite, weapon: WeaponId, partial: Partial<Shot>): void {
    this.add({
      sprite, weapon, vx: 0, vy: 0, life: 900, w: 20, h: 16, damage: WEAPONS[weapon].damage, pierce: false, solid: true,
      destructible: false, homing: false, gravity: 0, grow: 0, explode: false, puddle: false, falling: false, hit: new Set(), ...partial,
    });
  }

  fire(pressed: boolean): void {
    if (this.weapons.active === "sword") return;
    const id = this.weapons.active;
    const player = this.hooks.player;
    // Mode Omega menggantikan tembakan selama aktif.
    if (id === "omega" && player.omega > 0) return this.omegaVolley();
    const cost = this.weapons.use(id, player.energy);
    if (cost === null) {
      if (pressed && player.energy < WEAPONS[id].cost) this.hooks.toast("Energi senjata belum cukup");
      return;
    }
    player.energy -= cost;
    const dir = player.facing;
    const x = player.x + dir * 34;
    const y = player.y - 2;
    const color = WEAPONS[id].color;
    const sprite = (key: string, px = x, py = y) => this.scene.add.sprite(px, py, key).setFlipX(dir < 0);
    if (id !== "blaster") audio.play(`w-${id}` as Sfx);
    else audio.play("blaster");
    if (id === "titan") player.pose("guardian-slash", 420);
    else if (id === "cryo") player.pose("guardian-slash", 260);
    else player.pose("hero-shoot", 180);

    switch (id) {
      case "blaster":
        this.friendly(sprite("shot-blaster").play("shot-blaster"), id, { vx: dir * 660 });
        break;
      case "aero":
        this.friendly(sprite("shot-aero").play("shot-aero"), id, { vx: dir * 780, life: 1000, w: 56, h: 32, pierce: true });
        player.boost();
        break;
      case "pulse":
        this.friendly(sprite("shot-pulse").setScale(0.6), id, { vx: dir * 400, life: 950, w: 30, h: 56, pierce: true, solid: false, grow: 1.1 });
        break;
      case "shield":
        player.shield = 4000;
        this.area(new Phaser.Geom.Rectangle(player.x - 70, player.y - 70, 140, 130), WEAPONS.shield.damage, id);
        break;
      case "inferno":
        this.friendly(sprite("shot-orb").setTint(color).setScale(1.5), id, { vx: dir * 430, vy: -260, gravity: 900, w: 30, h: 30, explode: true, life: 1600 });
        break;
      case "cryo": {
        const box = new Phaser.Geom.Rectangle(dir > 0 ? player.x : player.x - 190, player.y - 110, 190, 150);
        for (const offset of [-24, 0, 24]) {
          this.fade(sprite("shot-shard", x, y + offset).setTint(color), x + dir * 150, y + offset * 2.4, 220);
        }
        this.area(box, WEAPONS.cryo.damage, id, (enemy) => { enemy.frozen = enemy.kind === "elite" ? 900 : 2600; });
        this.hooks.world.freezeNodes(box);
        break;
      }
      case "thunder":
        this.thunder();
        break;
      case "titan": {
        const box = new Phaser.Geom.Rectangle(dir > 0 ? player.x - 10 : player.x - 130, player.y - 90, 140, 130);
        this.area(box, WEAPONS.titan.damage, id);
        this.scene.cameras.main.shake(140, 0.005);
        this.friendly(sprite("shot-gust", x, player.actor.body.bottom - 18).setTint(color).setScale(1.3), id, { vx: dir * 420, life: 700, w: 60, h: 36, damage: 4, pierce: true });
        break;
      }
      case "toxic": {
        const cx = player.x + dir * 120;
        const view = this.scene.add.circle(cx, y, 70, color, 0.35).setStrokeStyle(3, color).setDepth(11);
        this.clouds.push({ view, x: cx, y, r: 80, life: 2400, tick: 0, damage: 1 });
        break;
      }
      case "nebula":
        for (const offset of [-1, 0, 1]) {
          this.friendly(sprite("shot-star", x, y + offset * 14), id, { vx: dir * 420, vy: offset * 150, homing: true, life: 1500, w: 22, h: 22, solid: false });
        }
        break;
      case "omega":
        player.omega = 8000;
        this.hooks.toast("Omega Mode aktif!");
        break;
    }
  }

  private omegaVolley(): void {
    if (this.omegaShot > 0) return;
    this.omegaShot = 200;
    const player = this.hooks.player;
    const dir = player.facing;
    audio.play("blaster");
    player.pose("hero-shoot", 160);
    for (const vy of [-150, 0, 150]) {
      const sprite = this.scene.add.sprite(player.x + dir * 34, player.y - 2, "shot-star").setTint(0xfca5a5);
      this.friendly(sprite, "omega", { vx: dir * 620, vy, w: 22, h: 22, pierce: true });
    }
  }

  private fade(sprite: Phaser.GameObjects.Sprite, x: number, y: number, duration: number): void {
    this.scene.tweens.add({ targets: sprite, x, y, alpha: 0, duration, onComplete: () => sprite.destroy() });
  }

  bolt(x1: number, y1: number, x2: number, y2: number, color = 0xfde047): void {
    const g = this.scene.add.graphics().setDepth(14);
    for (const [width, tint] of [[9, color], [3, 0xffffff]]) {
      g.lineStyle(width, tint, 1).beginPath().moveTo(x1, y1);
      for (let i = 1; i < 7; i += 1) {
        g.lineTo(x1 + ((x2 - x1) * i) / 7 + Phaser.Math.Between(-14, 14), y1 + ((y2 - y1) * i) / 7 + Phaser.Math.Between(-14, 14));
      }
      g.lineTo(x2, y2).strokePath();
    }
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() });
  }

  private thunder(): void {
    const player = this.hooks.player;
    let from = { x: player.x + player.facing * 30, y: player.y - 4 };
    const targets = this.hooks.enemies()
      .filter((enemy) => enemy.alive && Phaser.Math.Distance.Between(player.x, player.y, enemy.actor.x, enemy.actor.y) < 440)
      .slice(0, 4);
    for (const enemy of targets) {
      const to = { x: enemy.actor.x, y: enemy.actor.y };
      this.bolt(from.x, from.y, to.x, to.y);
      this.damageEnemy(enemy, WEAPONS.thunder.damage + 1);
      from = to;
    }
    const boss = this.hooks.boss();
    if (boss?.active && !boss.hidden && Math.abs(boss.sprite.x - player.x) < 520) {
      this.bolt(from.x, from.y, boss.sprite.x, boss.sprite.y);
      this.damageBoss(null, WEAPONS.thunder.damage + 1, "thunder");
    }
    for (const block of [...this.hooks.world.blocks]) {
      if (Phaser.Math.Distance.Between(player.x, player.y, block.data.x, block.data.y) > 440) continue;
      this.bolt(player.x, player.y, block.data.x + 16, block.data.y + 20);
      this.hooks.world.hitBlocks(new Phaser.Geom.Rectangle(block.data.x, block.data.y, block.data.w, block.data.h), "thunder");
    }
    if (targets.length === 0 && !boss?.active) this.bolt(from.x, from.y, from.x + player.facing * 180, from.y);
  }

  enemyShot(x: number, y: number, vx: number, vy: number, options: ShotOptions = {}): void {
    const texture = options.falling ? "shot-shard" : options.texture ?? "shot-enemy";
    const sprite = this.scene.add.sprite(x, y, texture).setFlipX(texture === "shot-gust" && vx < 0);
    if (options.tint) sprite.setTint(options.tint);
    if (options.falling) sprite.setRotation(Math.atan2(vy, vx)).setScale(1.3);
    const gust = texture === "shot-gust";
    this.add({
      sprite, vx, vy, life: options.life ?? 4000, w: gust ? 40 : 18, h: gust ? 22 : 18, weapon: null, damage: 1,
      pierce: false, solid: false, destructible: options.destructible ?? false, homing: options.homing ?? false,
      gravity: options.gravity ?? 0, grow: 0, explode: false, puddle: options.puddle ?? false, falling: options.falling ?? false, hit: new Set(),
    });
  }

  private add(shot: Shot): void {
    shot.sprite.setDepth(9);
    this.shots.push(shot);
  }

  private boxOf(shot: Shot): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(shot.sprite.x - shot.w / 2, shot.sprite.y - shot.h / 2, shot.w, shot.h);
  }

  private remove(shot: Shot, effect: boolean): void {
    const index = this.shots.indexOf(shot);
    if (index < 0) return;
    this.shots.splice(index, 1);
    const { x, y } = shot.sprite;
    if (shot.explode) {
      const fx = this.scene.add.sprite(x, y, "explosion").setDepth(12).setScale(1.7).setTint(0xfdba74).play("explosion");
      fx.once("animationcomplete", () => fx.destroy());
      audio.play("explode");
      this.area(new Phaser.Geom.Rectangle(x - 80, y - 80, 160, 160), shot.damage, "inferno");
    } else if (effect) {
      const fx = this.scene.add.sprite(x, y, "impact").setDepth(12).play("impact");
      fx.once("animationcomplete", () => fx.destroy());
    }
    shot.sprite.destroy();
  }

  clearEnemyShots(): void {
    for (const shot of [...this.shots]) if (!shot.weapon) this.remove(shot, true);
  }

  private nearest(x: number, y: number): { x: number; y: number } | null {
    const boss = this.hooks.boss();
    const points = this.hooks.enemies().filter((enemy) => enemy.alive).map((enemy) => ({ x: enemy.actor.x, y: enemy.actor.y }));
    if (boss?.active && !boss.hidden) points.push({ x: boss.sprite.x, y: boss.sprite.y });
    let best: { x: number; y: number } | null = null;
    let distance = 420;
    for (const point of points) {
      const d = Phaser.Math.Distance.Between(x, y, point.x, point.y);
      if (d < distance) [best, distance] = [point, d];
    }
    return best;
  }

  update(delta: number): void {
    const seconds = delta / 1000;
    const player = this.hooks.player;
    this.omegaShot = Math.max(0, this.omegaShot - delta);
    this.comboTime = Math.max(0, this.comboTime - delta);

    for (const cloud of [...this.clouds]) {
      cloud.life -= delta;
      cloud.tick -= delta;
      if (cloud.tick <= 0) {
        cloud.tick = 500;
        const box = new Phaser.Geom.Rectangle(cloud.x - cloud.r, cloud.y - cloud.r, cloud.r * 2, cloud.r * 2);
        this.area(box, cloud.damage, "toxic", (enemy) => { enemy.slowed = 1200; });
      }
      cloud.view.setAlpha(Math.min(1, cloud.life / 500)).setScale(1 + Math.sin(cloud.life / 140) * 0.06);
      if (cloud.life <= 0) {
        cloud.view.destroy();
        this.clouds.splice(this.clouds.indexOf(cloud), 1);
      }
    }

    for (const shot of [...this.shots]) {
      if (!this.shots.includes(shot)) continue;
      shot.life -= delta;
      if (shot.homing) {
        const target = shot.weapon ? this.nearest(shot.sprite.x, shot.sprite.y) : shot.life > 1200 ? player : null;
        if (target) {
          const speed = shot.weapon ? 520 : 150;
          const angle = Math.atan2(target.y - shot.sprite.y, target.x - shot.sprite.x);
          shot.vx = Phaser.Math.Linear(shot.vx, Math.cos(angle) * speed, shot.weapon ? 0.14 : 0.04);
          shot.vy = Phaser.Math.Linear(shot.vy, Math.sin(angle) * speed, shot.weapon ? 0.14 : 0.04);
        }
      }
      shot.vy += shot.gravity * seconds;
      shot.sprite.x += shot.vx * seconds;
      shot.sprite.y += shot.vy * seconds;
      if (shot.grow) {
        const scale = Math.min(1.5, shot.sprite.scaleY + shot.grow * seconds);
        shot.sprite.setScale(scale);
        shot.w = 36 * scale;
        shot.h = 90 * scale;
      }
      const floor = CFG.groundY - 6;
      if ((shot.puddle || shot.falling) && shot.vy > 0 && shot.sprite.y >= floor) {
        // Gumpalan meninggalkan genangan berbahaya sebentar.
        if (shot.puddle) this.hooks.world.zone(shot.sprite.x - 45, floor - 12, 90, 18, 150, 1800, "fire");
        this.remove(shot, true);
        continue;
      }
      if (shot.explode && shot.sprite.y >= floor) {
        this.remove(shot, true);
        continue;
      }
      if (shot.life <= 0 || shot.sprite.y > 640 || shot.sprite.y < -700) {
        this.remove(shot, false);
        continue;
      }
      const box = this.boxOf(shot);
      if (!shot.weapon) {
        if (player.shield > 0 && Phaser.Math.Distance.Between(player.x, player.y, shot.sprite.x, shot.sprite.y) < 48) {
          this.remove(shot, true);
        } else if (overlaps(box, player.actor.getBounds()) && player.damage(shot.damage, shot.sprite.x)) {
          this.remove(shot, true);
        }
        continue;
      }
      if (this.hooks.world.hitBlocks(box, shot.weapon)) {
        this.remove(shot, true);
        continue;
      }
      if (shot.solid && this.hooks.world.solids.some((s) => (s.body as Phaser.Physics.Arcade.StaticBody).enable && (s.body as Phaser.Physics.Arcade.StaticBody).checkCollision.left && overlaps(box, s.getBounds()))) {
        this.remove(shot, true);
        continue;
      }
      const eraser = shot.weapon === "pulse" || shot.weapon === "omega";
      const blocker = this.shots.find((other) => !other.weapon && (eraser || other.destructible) && overlaps(box, this.boxOf(other)));
      if (blocker) {
        this.remove(blocker, true);
        if (!shot.pierce) {
          this.remove(shot, false);
          continue;
        }
      }
      let used = false;
      for (const enemy of this.hooks.enemies()) {
        if (!enemy.alive || shot.hit.has(enemy) || !overlaps(box, enemy.actor.getBounds())) continue;
        shot.hit.add(enemy);
        used = true;
        if (!shot.explode) this.damageEnemy(enemy, shot.damage);
        if (!shot.pierce) break;
      }
      const boss = this.hooks.boss();
      if (boss && !(used && !shot.pierce) && !shot.hit.has(boss)) {
        if (shot.explode ? boss.active && !boss.hidden && overlaps(box, boss.hitbox) : this.damageBoss(box, shot.damage, shot.weapon)) {
          shot.hit.add(boss);
          used = true;
        }
      }
      if (used && !shot.pierce) this.remove(shot, true);
    }
  }
}
