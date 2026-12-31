import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { createActor, type Actor } from "../entities/actor";
import type { Player, Ground } from "../entities/player";
import type { BlockData, FallerData, JetData, JetStyle, LevelDefinition, PlatformData, Surface, WeaponId } from "../types";
import { audio } from "./audio";

const G = CFG.groundY;
const THEME_INDEX = ["home", "district", "clinic", "foundry", "cryo", "power", "mine", "waste", "orbital", "core"];
const JET_COLOR: Record<JetStyle, number> = { fire: 0xf97316, electric: 0xfde047, laser: 0xef4444, spike: 0xcbd5e1, gas: 0x84cc16 };

type Solid = { rect: Phaser.GameObjects.Rectangle; data: PlatformData; tiles: Phaser.GameObjects.Image[]; surface: Surface; timer: number; gone: boolean; near: boolean };
type Mover = { rect: Actor; view: Phaser.GameObjects.Container; min: number; max: number; speed: number };
type Zone = { x: number; y: number; w: number; h: number; warn: number; active: number; style: JetStyle | null };
type Faller = { data: FallerData; view: Phaser.GameObjects.Image; timer: number; speed: number };
type Block = { data: BlockData; rect: Phaser.GameObjects.Rectangle; tiles: Phaser.GameObjects.Image[] };

/** Semua bagian dunia yang padat atau berbahaya. */
export class World {
  readonly solids: Phaser.GameObjects.Rectangle[] = [];
  private platforms: Solid[] = [];
  private movers: Mover[] = [];
  private zones: Zone[] = [];
  private fallers: Faller[] = [];
  blocks: Block[] = [];
  private nodes: { view: Phaser.GameObjects.Image; used: boolean }[] = [];
  private actors: Actor[] = [];
  private readonly paint: Phaser.GameObjects.Graphics;
  private clock = 0;
  private readonly frameBase: number;
  private readonly slopes: LevelDefinition["slopes"];
  private culledAt = Number.NaN;
  private windBoost = { speed: 0, time: 0 };
  private gravityBoost = { scale: 1, time: 0 };

  constructor(private scene: Phaser.Scene, private level: LevelDefinition) {
    this.frameBase = THEME_INDEX.indexOf(level.theme) * 6;
    this.paint = scene.add.graphics().setDepth(7);
    this.slopes = level.slopes;
    this.buildSlopes();
    for (const data of level.platforms) this.build(data);
    for (const data of level.movers) this.buildMover(data.x, data.y, data.w, data.range, data.speed);
    for (const data of level.fallers) {
      const view = scene.add.image(data.x, data.y, data.style === "ice" ? "faller-ice" : "faller-rock").setDepth(6);
      this.fallers.push({ data, view, timer: -1, speed: 0 });
    }
    for (const data of level.blocks) this.buildBlock(data);
    for (const data of level.nodes) this.nodes.push({ view: scene.add.image(data.x, data.y, "cryo-node").setDepth(4), used: false });
    for (const region of level.regions) this.decorate(region.x, region.w, region.wind, region.gravity);
  }

  private tile(x: number, y: number, frame: number): Phaser.GameObjects.Image {
    return this.scene.add.image(x, y, "tiles", this.frameBase + frame).setOrigin(0).setDepth(2);
  }

  private solid(x: number, y: number, w: number, h: number, oneWay: boolean): Phaser.GameObjects.Rectangle {
    const rect = this.scene.add.rectangle(x + w / 2, y + h / 2, w, h, 0, 0);
    this.scene.physics.add.existing(rect, true);
    if (oneWay) {
      const body = rect.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    }
    this.solids.push(rect);
    for (const actor of this.actors) this.scene.physics.add.collider(actor, rect);
    return rect;
  }

  private build(data: PlatformData): void {
    const { x, y, w, kind } = data;
    const surface = data.surface ?? "normal";
    // Tanah diteruskan ke bawah layar untuk tampilan sentuh yang kameranya lebih rendah.
    const height = data.h ?? (kind === "ledge" ? 14 : CFG.height - y + 100);
    const tiles: Phaser.GameObjects.Image[] = [];
    for (let dx = 0; dx < w; dx += 32) {
      const width = Math.min(32, w - dx);
      if (kind === "ledge") {
        tiles.push(this.tile(x + dx, y, 2).setCrop(0, 0, width, 32));
        continue;
      }
      for (let dy = 0; dy < height; dy += 32) {
        tiles.push(this.tile(x + dx, y + dy, kind === "wall" ? 3 : dy === 0 ? 0 : 1).setCrop(0, 0, width, Math.min(32, height - dy)));
      }
    }
    const tint = surface === "ice" ? 0xbfe9ff : surface === "crumble" ? 0xd6a06a : surface === "blink" ? 0x67e8f9 : null;
    if (tint !== null) tiles.forEach((tile) => tile.setTint(tint));
    const rect = this.solid(x, y, w, height, kind === "ledge");
    if (surface === "climb") {
      const grips = this.scene.add.graphics().setDepth(3);
      for (let dy = 18; y + dy < G - 8; dy += 30) {
        grips.fillStyle(0xfde047, 1).fillRect(x + 2, y + dy, 18, 7).lineStyle(2, 0x0f172a, 1).strokeRect(x + 2, y + dy, 18, 7);
      }
      this.scene.add.text(x - 6, y - 26, "PANJAT ▲", { fontSize: "13px", fontStyle: "bold", color: "#ffffff", stroke: "#0f172a", strokeThickness: 4 }).setDepth(3);
    }
    // Lantai jauh dari layar tidak digambar; level panjang berisi ribuan ubin.
    tiles.forEach((tile) => tile.setVisible(false));
    this.platforms.push({ rect, data, tiles, surface, timer: 0, gone: false, near: false });
    this.culledAt = Number.NaN;
  }

  private buildMover(x: number, y: number, w: number, range: number, speed: number): void {
    const rect = createActor(this.scene, x + w / 2, y + 16, w, 16);
    rect.body.setAllowGravity(false).setImmovable(true).setVelocityX(speed);
    rect.body.checkCollision.down = rect.body.checkCollision.left = rect.body.checkCollision.right = false;
    const tiles: Phaser.GameObjects.Image[] = [];
    for (let dx = 0; dx < w; dx += 32) tiles.push(this.scene.add.image(-w / 2 + dx, 0, "tiles", this.frameBase + 2).setOrigin(0));
    const view = this.scene.add.container(x + w / 2, y, tiles).setDepth(3);
    this.movers.push({ rect, view, min: x + w / 2, max: x + w / 2 + range, speed });
  }

  private buildBlock(data: BlockData): void {
    const isSwitch = data.needs.length === 1 && data.needs[0] === "thunder";
    const tiles: Phaser.GameObjects.Image[] = [];
    for (let dy = 0; dy < data.h; dy += 32) tiles.push(this.tile(data.x, data.y + dy, isSwitch ? 5 : 4));
    this.blocks.push({ data, tiles, rect: this.solid(data.x, data.y, data.w, data.h, false) });
  }

  private buildSlopes(): void {
    const fill = [0x92603a, 0x475569, 0x64748b, 0x57342a, 0x3b6ea8, 0x33334d, 0x4a382a, 0x34452b, 0x252850, 0x2a1218];
    const edge = [0x10b981, 0xcbd5e1, 0x14b8a6, 0xf97316, 0xe0f2fe, 0xfde047, 0xd6a15f, 0xa3e635, 0xa5b4fc, 0xef4444];
    const theme = this.frameBase / 6;
    const g = this.scene.add.graphics().setDepth(2);
    for (const s of this.slopes) {
      // Sisi datar kecil di ujung atas agar sambungan ke dataran tinggi mulus.
      const up = s.y1 < s.y0;
      const a = s.x + (up ? 0 : 24);
      const b = s.x + s.w - (up ? 24 : 0);
      const points = [new Phaser.Math.Vector2(s.x, G), new Phaser.Math.Vector2(s.x, s.y0), new Phaser.Math.Vector2(a, s.y0),
        new Phaser.Math.Vector2(b, s.y1), new Phaser.Math.Vector2(s.x + s.w, s.y1), new Phaser.Math.Vector2(s.x + s.w, G)];
      g.fillStyle(fill[theme], 1).fillPoints(points, true);
      g.lineStyle(9, edge[theme], 1).strokePoints(points.slice(1, 5));
      g.lineStyle(2, 0x0f172a, 1).strokePoints(points.slice(1, 5).map((p) => new Phaser.Math.Vector2(p.x, p.y - 5)));
    }
  }

  /** Tinggi permukaan miring di x, atau null bila tidak ada. */
  slopeY(x: number): number | null {
    for (const s of this.slopes) {
      if (x < s.x || x > s.x + s.w) continue;
      const up = s.y1 < s.y0;
      const a = s.x + (up ? 0 : 24);
      const t = Phaser.Math.Clamp((x - a) / (s.w - 24), 0, 1);
      return s.y0 + (s.y1 - s.y0) * t;
    }
    return null;
  }

  /** True bila pemain menempel pada tembok panjat di sisi arah geraknya. */
  climbable(player: Player, direction: number): boolean {
    const body = player.actor.body;
    if (direction === 0) return false;
    return this.platforms.some((item) => {
      if (item.surface !== "climb") return false;
      const left = item.data.x;
      const right = item.data.x + item.data.w;
      const edge = direction > 0 ? Math.abs(body.right - left) : Math.abs(body.left - right);
      return edge < 4 && body.bottom > item.data.y + 2 && body.top < item.data.y + (item.data.h ?? 600);
    });
  }

  private decorate(x: number, w: number, wind?: number, gravity?: number): void {
    for (let i = 0; i < w / 90; i += 1) {
      const streak = wind !== undefined;
      const px = x + i * 90 + 20;
      const py = 120 + ((i * 97) % 300);
      const item = streak ? this.scene.add.rectangle(px, py, 34, 3, 0xffffff, 0.75) : this.scene.add.circle(px, py + 60, 3, 0xc7d2fe, 0.9);
      item.setDepth(1);
      this.scene.tweens.add({
        targets: item, alpha: 0, repeat: -1, duration: 900 + (i % 4) * 180,
        x: streak ? px + Math.sign(wind) * 110 : px, y: streak ? item.y : item.y - (gravity && gravity < 1 ? 120 : 0),
      });
    }
  }

  addActor(actor: Actor): void {
    this.actors.push(actor);
    this.scene.physics.add.collider(actor, this.solids);
    for (const mover of this.movers) this.scene.physics.add.collider(actor, mover.rect);
  }

  /** Dinding arena boss. */
  wall(x: number): void {
    this.solid(x, -700, 32, G + 700, false);
  }

  /** Pintu sementara; panggil fungsi yang dikembalikan untuk membukanya. */
  gate(x: number): () => void {
    const rect = this.solid(x, -700, 32, G + 700, false);
    const bars: Phaser.GameObjects.Rectangle[] = [];
    for (let y = G - 24; y > 0; y -= 52) {
      bars.push(this.scene.add.rectangle(x + 16, y, 26, 44, 0x1e293b).setStrokeStyle(3, 0xef4444).setDepth(6).setScale(1, 0));
    }
    this.scene.tweens.add({ targets: bars, scaleY: 1, duration: 220, delay: this.scene.tweens.stagger(25, {}) });
    return () => {
      this.solids.splice(this.solids.indexOf(rect), 1);
      rect.destroy();
      this.scene.tweens.add({ targets: bars, scaleY: 0, alpha: 0, duration: 260, onComplete: () => bars.forEach((bar) => bar.destroy()) });
    };
  }

  zone(x: number, y: number, w: number, h: number, warn: number, active: number, style: JetStyle | null = null): void {
    this.zones.push({ x, y, w, h, warn, active, style });
  }

  clearZones(): void {
    this.zones = [];
  }

  wind(speed: number, ms: number): void {
    this.windBoost = { speed, time: ms };
  }

  gravity(scale: number, ms: number): void {
    this.gravityBoost = { scale, time: ms };
  }

  /** Kondisi lantai dan udara di posisi pemain. */
  ground(player: Player): Ground {
    const result: Ground = { conveyor: 0, ice: false, wind: 0, gravity: 1 };
    const body = player.actor.body;
    for (const item of this.platforms) {
      if (item.gone || item.surface === "normal") continue;
      const top = item.rect.y - item.rect.height / 2;
      if (Math.abs(body.bottom - top) > 6 || body.right < item.data.x || body.left > item.data.x + item.data.w) continue;
      if (item.surface === "ice") result.ice = true;
      if (item.surface === "conveyor-left") result.conveyor = -110;
      if (item.surface === "conveyor-right") result.conveyor = 110;
      if (item.surface === "crumble" && item.timer === 0 && player.grounded) item.timer = 1;
    }
    for (const region of this.level.regions) {
      if (player.x < region.x || player.x > region.x + region.w) continue;
      result.wind += region.wind ?? 0;
      result.gravity = region.gravity ?? result.gravity;
    }
    if (this.windBoost.time > 0) result.wind += this.windBoost.speed;
    if (this.gravityBoost.time > 0) result.gravity = this.gravityBoost.scale;
    return result;
  }

  /** Titik aman untuk muncul lagi: lantai tetap yang normal, jauh dari tepi. */
  safeSpot(player: Player): { x: number; y: number } | null {
    const body = player.actor.body;
    if (!body.blocked.down) return null;
    for (const item of this.platforms) {
      if (item.surface !== "normal" || item.data.kind !== "ground") continue;
      if (Math.abs(body.bottom - item.data.y) > 4 || player.x < item.data.x + 48 || player.x > item.data.x + item.data.w - 48) continue;
      const dangerous = this.level.jets.some((jet) => Math.abs(jet.x + jet.w / 2 - player.x) < 100);
      return dangerous ? null : { x: player.x, y: item.data.y };
    }
    return null;
  }

  private setSolid(item: Solid, gone: boolean): void {
    item.gone = gone;
    (item.rect.body as Phaser.Physics.Arcade.StaticBody).enable = !gone;
    item.tiles.forEach((tile) => tile.setVisible(!gone && item.near));
  }

  private strikePlayer(player: Player, x: number, y: number, w: number, h: number, damage: number): void {
    if (Phaser.Geom.Intersects.RectangleToRectangle(new Phaser.Geom.Rectangle(x, y, w, h), player.actor.getBounds())) {
      player.damage(damage, x + w / 2);
    }
  }

  /** Perbarui ubin yang terlihat hanya saat kamera sudah bergeser cukup jauh. */
  private cull(left: number, width: number): void {
    const step = Math.floor(left / 256);
    if (step === this.culledAt) return;
    this.culledAt = step;
    const from = step * 256 - 512;
    const to = step * 256 + width + 768;
    for (const item of this.platforms) {
      const near = item.data.x + item.data.w > from && item.data.x < to;
      if (!near && !item.near) continue;
      item.near = near;
      for (const tile of item.tiles) tile.setVisible(near && !item.gone && tile.x > from - 32 && tile.x < to);
    }
  }

  update(delta: number, player: Player): void {
    this.clock += delta;
    this.cull(this.scene.cameras.main.worldView.x, CFG.width);
    this.windBoost.time -= delta;
    this.gravityBoost.time -= delta;
    const g = this.paint;
    g.clear();
    const view = this.scene.cameras.main.worldView;
    const visible = (x: number, w: number) => x + w > view.x - 200 && x < view.right + 200;

    for (const mover of this.movers) {
      if (mover.rect.x >= mover.max) mover.rect.body.setVelocityX(-mover.speed);
      else if (mover.rect.x <= mover.min) mover.rect.body.setVelocityX(mover.speed);
      mover.view.setPosition(mover.rect.x, mover.rect.y - 8);
    }

    for (const item of this.platforms) {
      if (item.surface === "crumble" && item.timer > 0) {
        item.timer += delta;
        if (item.timer < 700) item.tiles.forEach((tile) => tile.setAlpha(Math.floor(item.timer / 60) % 2 ? 0.5 : 1));
        else if (!item.gone) this.setSolid(item, true);
        if (item.timer > 3200) {
          this.setSolid(item, false);
          item.tiles.forEach((tile) => tile.setAlpha(1));
          item.timer = 0;
        }
      } else if (item.surface === "blink") {
        const phase = (this.clock + (item.data.offset ?? 0)) % 3600;
        const gone = phase > 2600;
        if (gone !== item.gone) this.setSolid(item, gone);
        if (!gone) item.tiles.forEach((tile) => tile.setAlpha(phase > 2000 && Math.floor(phase / 90) % 2 ? 0.45 : 1));
      }
      if (item.surface.startsWith("conveyor") && visible(item.data.x, item.data.w)) {
        const way = item.surface === "conveyor-left" ? -1 : 1;
        g.fillStyle(0xfbbf24, 0.9);
        for (let dx = 0; dx < item.data.w - 24; dx += 48) {
          const x = item.data.x + dx + ((((this.clock / 12) * way) % 48) + 48) % 48;
          g.fillTriangle(x + (way > 0 ? 0 : 12), item.data.y + 5, x + (way > 0 ? 12 : 0), item.data.y + 11, x + (way > 0 ? 0 : 12), item.data.y + 17);
        }
      }
    }

    for (const jet of this.level.jets) if (visible(jet.x, jet.w)) this.drawJet(jet, player);

    for (const zone of [...this.zones]) {
      if (zone.warn > 0) {
        zone.warn -= delta;
        g.fillStyle(0xf59e0b, 0.22).fillRect(zone.x, zone.y, zone.w, zone.h);
        g.lineStyle(3, 0xf59e0b, Math.floor(this.clock / 110) % 2 ? 1 : 0.35).strokeRect(zone.x, zone.y, zone.w, zone.h);
        if (zone.warn <= 0 && zone.active > 0) audio.play("explode");
      } else if (zone.active > 0) {
        zone.active -= delta;
        this.drawActive(zone.style, zone.x, zone.y, zone.w, zone.h);
        this.strikePlayer(player, zone.x, zone.y, zone.w, zone.h, 1);
      }
      if (zone.warn <= 0 && zone.active <= 0) this.zones.splice(this.zones.indexOf(zone), 1);
    }

    this.updateFallers(delta, player);
  }

  private drawActive(style: JetStyle | null, x: number, y: number, w: number, h: number): void {
    const g = this.paint;
    const color = style ? JET_COLOR[style] : 0xef4444;
    g.fillStyle(color, style === "gas" ? 0.45 : 0.6).fillRect(x, y, w, h);
    g.lineStyle(2, 0xffffff, 0.9).strokeRect(x, y, w, h);
    const t = this.clock / 60;
    if (style === "spike") {
      g.fillStyle(0xf8fafc, 1).lineStyle(2, 0x0f172a, 1);
      for (let dx = 0; dx + 20 <= w; dx += 20) {
        g.fillTriangle(x + dx, y + h, x + dx + 10, y + 6, x + dx + 20, y + h);
        g.strokeTriangle(x + dx, y + h, x + dx + 10, y + 6, x + dx + 20, y + h);
      }
    } else if (style === "electric") {
      g.lineStyle(3, 0xffffff, 1).beginPath();
      const tall = h > w;
      const length = tall ? h : w;
      for (let d = 0; d <= length; d += 24) {
        const wobble = Math.sin(t * 3 + d) * 9;
        const px = tall ? x + w / 2 + wobble : x + d;
        const py = tall ? y + d : y + h / 2 + wobble;
        if (d === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    } else if (style === "fire" || style === "gas") {
      g.fillStyle(style === "fire" ? 0xfde047 : 0xd9f99d, 0.7);
      for (let i = 0; i < Math.max(3, w / 30); i += 1) {
        g.fillCircle(x + ((i * 37 + t * 4) % w), y + h - ((i * 53 + t * 14) % h), 7);
      }
    }
  }

  private drawJet(jet: JetData, player: Player): void {
    const g = this.paint;
    const phase = (this.clock + jet.offset) % jet.period;
    const activeFrom = jet.period - jet.on;
    g.fillStyle(0x334155, 1).lineStyle(2, 0x0f172a, 1);
    g.fillRect(jet.x - 6, G - 8, jet.w + 12, 8).strokeRect(jet.x - 6, G - 8, jet.w + 12, 8);
    if (jet.y + jet.h > G - 100 && jet.w < 40) g.fillRect(jet.x - 8, jet.y - 14, jet.w + 16, 14);
    if (phase >= activeFrom) {
      this.drawActive(jet.style, jet.x, jet.y, jet.w, jet.h);
      this.strikePlayer(player, jet.x + 4, jet.y, jet.w - 8, jet.h, 1);
    } else if (phase >= activeFrom - 600) {
      g.lineStyle(2, 0xfbbf24, Math.floor(this.clock / 90) % 2 ? 1 : 0.3).strokeRect(jet.x, jet.y, jet.w, jet.h);
      g.fillStyle(0xfbbf24, 1).fillCircle(jet.x + jet.w / 2, G - 4, 4);
    }
  }

  private updateFallers(delta: number, player: Player): void {
    for (const item of this.fallers) {
      const { data, view } = item;
      if (item.timer < 0) {
        if (player.x > data.x - 110 && player.x < data.x + 60 && player.y > data.y - 40) item.timer = 0;
        continue;
      }
      item.timer += delta;
      if (item.timer < 550) {
        view.x = data.x + Math.sin(item.timer / 22) * 3;
      } else if (item.timer < 2600) {
        item.speed = Math.min(620, item.speed + delta * 1.4);
        view.y += (item.speed * delta) / 1000;
        if (view.visible) this.strikePlayer(player, data.x - 13, view.y - 22, 26, 44, 1);
        if (view.y > G - 16) view.setVisible(false);
      } else {
        item.timer = -1;
        item.speed = 0;
        view.setVisible(true).setPosition(data.x, data.y);
      }
    }
  }

  /** Coba hancurkan penghalang. Mengembalikan true bila kotak mengenai penghalang. */
  hitBlocks(box: Phaser.Geom.Rectangle, weapon: WeaponId): boolean {
    for (const block of this.blocks) {
      const area = new Phaser.Geom.Rectangle(block.data.x - 4, block.data.y, block.data.w + 8, block.data.h);
      if (!Phaser.Geom.Intersects.RectangleToRectangle(box, area)) continue;
      if (block.data.needs.includes(weapon) || weapon === "omega") {
        this.blocks.splice(this.blocks.indexOf(block), 1);
        this.solids.splice(this.solids.indexOf(block.rect), 1);
        block.rect.destroy();
        for (const tile of block.tiles) {
          this.scene.tweens.add({ targets: tile, y: tile.y + 60, x: tile.x + Phaser.Math.Between(-40, 40), angle: 90, alpha: 0, duration: 420, onComplete: () => tile.destroy() });
        }
        audio.play("explode");
      }
      return true;
    }
    return false;
  }

  /** Cryo membentuk pijakan di kristal. */
  freezeNodes(box: Phaser.Geom.Rectangle): void {
    for (const node of this.nodes) {
      if (node.used || !Phaser.Geom.Intersects.RectangleToRectangle(box, node.view.getBounds())) continue;
      node.used = true;
      node.view.setTint(0x38bdf8);
      this.build({ x: node.view.x - 64, y: node.view.y + 110, w: 128, kind: "ledge", surface: "ice" });
    }
  }
}
