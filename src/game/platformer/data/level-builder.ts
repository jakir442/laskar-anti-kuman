import type { AllyId, PuzzleKind, EnemyKind, JetStyle, LevelDefinition, PickupKind, Surface, WeaponId } from "../types";

const G = 480;
const CFG_BOTTOM = 640;

/** Merangkai level dari bagian-bagian yang semuanya bisa dilewati dengan kemampuan dasar. */
export class LevelBuilder {
  private x = 0;
  private top = 0;
  private readonly data: Pick<LevelDefinition, "checkpoints" | "platforms" | "movers" | "enemies" | "pickups" | "jets" | "fallers" | "regions" | "blocks" | "nodes" | "sieges" | "puzzles" | "slopes" | "triggers"> = {
    checkpoints: [], platforms: [], movers: [], enemies: [], pickups: [], jets: [], fallers: [], regions: [], blocks: [], nodes: [], sieges: [], puzzles: [], slopes: [], triggers: [],
  };

  private ground(dx: number, w: number, surface?: Surface): void {
    this.data.platforms.push({ x: this.x + dx, y: G, w, kind: "ground", surface });
  }
  private ledge(dx: number, y: number, w: number, surface?: Surface, offset?: number): void {
    this.data.platforms.push({ x: this.x + dx, y, w, kind: "ledge", surface, offset });
  }
  private enemy(dx: number, kind: EnemyKind, y = 440, range = 110): void {
    this.data.enemies.push({ x: this.x + dx, y: kind === "spiky" || kind === "drone" ? Math.min(y, 300) : y, kind, range });
  }
  private pickup(dx: number, y: number, kind: PickupKind, info?: string): void {
    this.data.pickups.push({ x: this.x + dx, y, kind, info });
  }

  say(dialogue: string, jakir = true): this {
    this.data.triggers.push({ x: this.x + 60, dialogue, jakir });
    return this;
  }

  /** Arena pertempuran dengan kombinasi musuh. */
  fight(kinds: EnemyKind[], surface?: Surface): this {
    const w = 320 + kinds.length * 224;
    this.ground(0, w, surface);
    this.ledge(256, 376, 160);
    if (kinds.length > 2) this.ledge(w - 384, 376, 160);
    kinds.forEach((kind, i) => this.enemy(360 + i * 224, kind));
    this.x += w;
    return this;
  }

  /** Celah berturut-turut. */
  gaps(count: number, enemy?: EnemyKind, surface?: Surface): this {
    for (let i = 0; i < count; i += 1) {
      this.ground(0, 224, surface);
      if (enemy && i % 2 === 1) this.enemy(112, enemy, 440, 70);
      this.x += 224 + (i % 2 ? 128 : 96);
    }
    this.ground(0, 192);
    this.x += 192;
    return this;
  }

  /** Jurang dengan pijakan kecil; bisa rapuh atau berkedip. */
  stones(count: number, surface?: Surface, enemy?: EnemyKind): this {
    this.ground(0, 160);
    let dx = 236;
    for (let i = 0; i < count; i += 1) {
      // Pijakan berkedip diselingi pijakan padat, supaya selalu ada tempat menunggu irama.
      const solid = surface === "blink" && i % 2 === 1;
      this.ledge(dx, i % 2 ? 368 : 416, 128, solid ? undefined : surface, i * 500);
      if (enemy && i % 3 === 2) this.enemy(dx + 64, enemy, 230, 60);
      dx += 208;
    }
    this.ground(dx, 192);
    this.x += dx + 192;
    return this;
  }

  /** Pijakan bergerak di atas jurang. */
  lifts(count: number, enemy?: EnemyKind): this {
    this.ground(0, 160);
    this.x += 160;
    for (let i = 0; i < count; i += 1) {
      this.data.movers.push({ x: this.x + 72, y: 432, w: 128, range: 160, speed: 80 + i * 10 });
      if (enemy) this.enemy(200, enemy, 250, 90);
      this.ground(424, 160);
      this.x += 584;
    }
    return this;
  }

  /** Tantangan vertikal: naik bertahap, jalur atas, lalu turun. */
  tower(enemy: EnemyKind, info?: string): this {
    this.ground(0, 256);
    const steps = [392, 304, 216, 128, 40];
    steps.forEach((y, i) => this.ledge(288 + i * 176, y, 128));
    this.ledge(1152, 40, 512);
    this.ledge(1152, -56, 96);
    this.pickup(1200, -96, info ? "knowledge" : "ultimate", info);
    this.enemy(1440, enemy, 0, 120);
    this.ledge(1728, 152, 128);
    this.ledge(1904, 280, 128);
    this.ground(2064, 256);
    this.pickup(1520, 0, "energy");
    this.top = Math.min(this.top, -220);
    this.x += 2320;
    return this;
  }

  /** Terowongan dengan langit-langit rendah. */
  tunnel(kinds: EnemyKind[], fall?: "ice" | "rock"): this {
    const w = 1152;
    this.ground(0, w);
    this.data.platforms.push({ x: this.x + 192, y: 232, w: 768, h: 96, kind: "wall" });
    kinds.forEach((kind, i) => this.enemy(400 + i * 260, kind === "spiky" || kind === "drone" ? "fast" : kind));
    if (fall) for (let i = 0; i < 4; i += 1) this.data.fallers.push({ x: this.x + 288 + i * 180, y: 346, style: fall });
    this.x += w;
    return this;
  }

  /** Deretan bahaya berkala dengan peringatan. */
  jets(style: JetStyle, count: number, enemy?: EnemyKind): this {
    const w = 320 + count * 256;
    this.ground(0, w);
    for (let i = 0; i < count; i += 1) {
      const tall = style === "laser" || style === "electric";
      this.data.jets.push({
        x: this.x + 256 + i * 256, y: tall ? 300 : 384, w: tall ? 24 : 64, h: tall ? 180 : 96,
        style, period: 2800, on: 900, offset: i * 700,
      });
    }
    if (enemy) this.enemy(w - 120, enemy, 440, 60);
    this.x += w;
    return this;
  }

  fallers(style: "ice" | "rock", count: number, surface?: Surface): this {
    const w = 320 + count * 160;
    this.ground(0, w, surface);
    for (let i = 0; i < count; i += 1) this.data.fallers.push({ x: this.x + 240 + i * 160, y: 60, style });
    this.x += w;
    return this;
  }

  surfaceRun(surface: Surface, kinds: EnemyKind[]): this {
    for (let i = 0; i < 3; i += 1) {
      this.ground(0, 384, surface);
      if (kinds[i]) this.enemy(230, kinds[i], 440, 100);
      this.x += i < 2 ? 488 : 384;
    }
    return this;
  }

  /** Daerah berangin atau bergravitasi rendah di atas celah. */
  field(effect: { wind?: number; gravity?: number }, enemy: EnemyKind): this {
    const start = this.x;
    this.gaps(4, enemy);
    this.data.regions.push({ x: start + 160, w: this.x - start - 320, ...effect });
    return this;
  }

  /** Jalur rahasia opsional. Penghalang hanya terbuka oleh senjata tertentu. */
  secret(info: string, needs?: WeaponId[]): this {
    this.say("secret-found");
    this.ground(0, 896);
    this.ledge(160, 384, 128);
    this.ledge(336, 296, 128);
    this.ledge(512, 208, 288);
    this.pickup(736, 170, "knowledge", info);
    if (needs) this.data.blocks.push({ x: this.x + 640, y: 112, w: 32, h: 96, needs });
    this.data.nodes.push({ x: this.x + 440, y: 150 });
    this.ledge(384, 72, 160);
    this.pickup(464, 36, "ultimate");
    this.enemy(600, "small", 440, 150);
    this.top = Math.min(this.top, -60);
    this.x += 896;
    return this;
  }

  /** Arena terkunci dengan beberapa gelombang. */
  siege(...waves: EnemyKind[][]): this {
    this.ground(0, 1024);
    this.data.sieges.push({ x: this.x + 32, waves });
    this.ledge(192, 376, 128);
    this.ledge(704, 376, 128);
    this.x += 1024;
    return this;
  }

  /** Panjatan: tangga, pijakan bergerak di ketinggian, lalu turun. */
  climb(enemy: EnemyKind): this {
    this.ground(0, 192);
    this.ledge(256, 392, 128);
    this.ledge(448, 304, 128);
    this.ledge(640, 216, 128);
    this.data.movers.push({ x: this.x + 840, y: 216, w: 128, range: 200, speed: 95 });
    this.ledge(1240, 216, 192);
    this.enemy(1336, enemy, 176, 70);
    this.pickup(1336, 120, "energy");
    this.ledge(1536, 312, 128);
    this.ground(1728, 256);
    this.x += 1984;
    return this;
  }

  /** Jalur bercabang: bawah penuh musuh, atas berupa lompatan dengan hadiah. */
  fork(kinds: EnemyKind[], reward: PickupKind = "ultimate"): this {
    this.ground(0, 1600);
    this.ledge(256, 384, 128);
    this.ledge(432, 296, 128);
    this.ledge(608, 208, 320);
    this.ledge(1000, 208, 256);
    this.ledge(1328, 296, 128);
    this.pickup(1128, 170, reward);
    this.pickup(760, 170, "health");
    kinds.forEach((kind, i) => this.enemy(520 + i * 280, kind, 440, 90));
    this.x += 1600;
    return this;
  }

  /** Bukit: tanjakan, dataran tinggi berisi musuh, lalu turunan. */
  hills(kind: EnemyKind = "small"): this {
    this.ground(0, 1600);
    const slope = (dx: number, w: number, y0: number, y1: number) => this.data.slopes.push({ x: this.x + dx, w, y0, y1 });
    slope(160, 320, G, 360);
    this.data.platforms.push({ x: this.x + 480, y: 360, w: 192, kind: "ground" });
    slope(672, 256, 360, 264);
    this.data.platforms.push({ x: this.x + 928, y: 264, w: 224, kind: "ground" });
    slope(1152, 320, 264, G);
    this.enemy(576, kind, 320, 50);
    this.enemy(1040, kind, 224, 60);
    this.pickup(1040, 180, "energy");
    this.x += 1600;
    return this;
  }

  /** Tebing: dipanjat, dilintasi di atas, lalu melompat turun. */
  cliff(high = false): this {
    const top = high ? 64 : 192;
    this.ground(0, 384);
    this.data.platforms.push({ x: this.x + 384, y: top, w: 640, h: CFG_BOTTOM - top, kind: "ground", surface: "climb" });
    this.enemy(820, "turret", top - 40, 10);
    this.pickup(640, top - 40, high ? "ultimate" : "health");
    this.ledge(1120, Math.min(G - 110, top + 130), 128);
    this.ground(1024, 512);
    this.top = Math.min(this.top, top - 260);
    this.x += 1536;
    return this;
  }

  /** Ruang teka-teki berpintu. */
  puzzle(kind: PuzzleKind): this {
    this.say(`puzzle-${kind}`);
    this.ground(0, 1024);
    this.data.puzzles.push({ x: this.x + 32, kind });
    this.x += 1024;
    return this;
  }

  /** Persinggahan hadiah: peti, barang istimewa, dan pendamping. */
  bonus(item: PickupKind, ally?: AllyId): this {
    this.ground(0, 768);
    this.ledge(320, 376, 160);
    this.pickup(220, 440, item);
    this.pickup(400, 340, "chest");
    if (ally) this.pickup(580, 440, "ally", ally);
    this.x += 768;
    return this;
  }

  elite(): this {
    this.ground(0, 960);
    this.ledge(128, 376, 128);
    this.ledge(704, 376, 128);
    this.enemy(600, "elite", 424, 220);
    this.pickup(890, 440, "health");
    this.x += 960;
    return this;
  }

  checkpoint(): this {
    this.ground(0, 384);
    this.data.checkpoints.push(this.x + 192);
    this.pickup(300, 440, "health");
    this.x += 384;
    return this;
  }

  build(info: Pick<LevelDefinition, "id" | "order" | "name" | "subtitle" | "boss" | "theme">): LevelDefinition {
    // Gerbang dan arena boss.
    this.ground(0, 320);
    this.pickup(180, 440, "energy");
    this.data.triggers.push({ x: this.x + 100, dialogue: `${info.id}-preboss`, jakir: true });
    this.x += 320;
    const arenaX = this.x;
    this.ground(0, 960);
    this.ledge(96, 384, 128);
    this.ledge(416, 296, 128);
    this.ledge(736, 384, 128);
    return { ...info, ...this.data, arenaX, top: this.top };
  }
}
