import Phaser from "phaser";
import { preloadAssets, registerAnimations } from "../assets";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { BOSSES } from "../data/bosses";
import { BOSS_INTRO, BOSS_OUTRO, BOSS_PHASE, DIALOGUES, KNOWLEDGE } from "../data/dialogues";
import { WEAPONS } from "../data/weapons";
import { createActor, type Actor } from "../entities/actor";
import { Boss, type BossContext, type ShotOptions } from "../entities/boss";
import { Enemy } from "../entities/enemy";
import { Jakir } from "../entities/jakir";
import { Player } from "../entities/player";
import type { InputManager } from "../systems/input";
import type { WeaponInventory } from "../systems/weapon-system";
import type { DialogueLine, DialogueStyle, LevelDefinition, PickupData, PlatformData, SceneHost, WeaponId } from "../types";

export type LevelSceneData = {
  level: LevelDefinition;
  fromCheckpoint: boolean;
  input: InputManager;
  weapons: WeaponInventory;
  host: SceneHost;
};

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
  grow: number;
  hit: Set<object>;
};

type Zone = { rect: Phaser.GameObjects.Rectangle; warn: number; active: number };
type Mover = { rect: Actor; view: Phaser.GameObjects.Container; min: number; max: number; speed: number };

const G = CFG.groundY;
const THEMES = {
  home: { layers: [["bg-sky", 0.1], ["bg-city", 0.35]], top: [8, 9, 10], fill: [11, 12, 13] },
  district: { layers: [["bg-district", 0.25]], top: [0, 1, 2], fill: [4, 5, 6] },
  clinic: { layers: [["bg-clinic", 0.5]], top: [0, 1, 2], fill: [20, 21, 22] },
} as const;

export default class LevelScene extends Phaser.Scene {
  private cfg!: LevelSceneData;
  private player!: Player;
  private jakir!: Jakir;
  private boss: Boss | null = null;
  private bossStarted = false;
  private enemies: Enemy[] = [];
  private shots: Shot[] = [];
  private zones: Zone[] = [];
  private movers: Mover[] = [];
  private solids: Phaser.GameObjects.Rectangle[] = [];
  private pickups: { view: Phaser.GameObjects.Image; data: PickupData }[] = [];
  private layers: { sprite: Phaser.GameObjects.TileSprite; factor: number }[] = [];
  private fired = new Set<string>();
  private score = 0;
  private knowledge = 0;
  private germs = 0;
  private assistCooldown = 0;
  private hudClock = 0;
  private checkpoint = false;
  private checkpointView!: Phaser.GameObjects.Sprite;
  private safeX = 100;
  private over = false;
  private talks: { lines: DialogueLine[]; style: DialogueStyle; done?: () => void }[] = [];

  constructor() {
    super("level");
  }

  init(data: LevelSceneData): void {
    this.cfg = data;
    this.boss = null;
    this.bossStarted = false;
    this.enemies = [];
    this.shots = [];
    this.zones = [];
    this.movers = [];
    this.solids = [];
    this.pickups = [];
    this.layers = [];
    this.fired = new Set();
    this.score = 0;
    this.knowledge = 0;
    this.germs = 0;
    this.assistCooldown = 0;
    this.hudClock = 0;
    this.over = false;
    this.talks = [];
    this.checkpoint = data.fromCheckpoint;
    this.safeX = data.fromCheckpoint ? data.level.checkpointX : 100;
  }

  preload(): void {
    preloadAssets(this);
    this.load.on("loaderror", (file: Phaser.Loader.File) => console.error("Aset gagal dimuat:", file.key));
  }

  create(): void {
    registerAnimations(this);
    const { level } = this.cfg;
    const width = level.arenaX + CFG.width;
    this.physics.world.setBounds(0, 0, width, CFG.height + 400);

    THEMES[level.theme].layers.forEach(([key, factor], i) => {
      const sprite = this.add.tileSprite(0, -4, CFG.width, 544, key).setOrigin(0).setScrollFactor(0).setDepth(-20 + i);
      this.layers.push({ sprite, factor });
    });

    for (const platform of level.platforms) this.buildPlatform(platform);
    for (const data of level.movers) this.buildMover(data.x, data.y, data.w, data.range, data.speed);
    for (const hazard of level.hazards) this.buildHazard(hazard.x, hazard.w);
    for (const prop of level.props) this.add.image(prop.x, prop.y, prop.key).setDepth(0).setScale(prop.scale ?? 1);
    for (const data of level.pickups) {
      const view = this.add.image(data.x, data.y, `pickup-${data.kind}`).setDisplaySize(40, 40).setDepth(5);
      this.tweens.add({ targets: view, y: data.y - 7, yoyo: true, repeat: -1, duration: 700, ease: "Sine.easeInOut" });
      this.pickups.push({ view, data });
    }
    this.checkpointView = this.add.sprite(level.checkpointX, G + 4, "checkpoint-post", this.checkpoint ? 1 : 0).setOrigin(0.5, 1).setDepth(1);
    this.add.sprite(width - 70, G + 4, "exit-gate", 0).setOrigin(0.5, 1).setDepth(1);

    this.player = new Player(this, this.safeX);
    this.jakir = new Jakir(this);
    this.addColliders(this.player.actor);

    for (const data of level.enemies) {
      if (this.cfg.fromCheckpoint && data.x < level.checkpointX) continue;
      const enemy = new Enemy(this, data);
      this.addColliders(enemy.actor);
      this.enemies.push(enemy);
    }
    if (this.cfg.fromCheckpoint) {
      for (const trigger of level.triggers) if (trigger.x <= level.checkpointX) this.fired.add(trigger.dialogue);
    }

    this.cameras.main.setBounds(0, 0, width, CFG.height);
    this.cameras.main.startFollow(this.player.actor, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(120, 200);

    const sync = () => {
      this.player.sync();
      for (const enemy of this.enemies) if (enemy.alive) enemy.sync();
    };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, sync);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, sync));
    this.cfg.input.clear();
    this.emitHud();
  }

  // ---------- pembangunan level ----------

  private tile(x: number, y: number, frame: number): Phaser.GameObjects.Image {
    return this.add.image(x, y, "tiles", frame).setOrigin(0).setDepth(2);
  }

  private solid(x: number, y: number, w: number, h: number, oneWay: boolean): void {
    const rect = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0, 0);
    this.physics.add.existing(rect, true);
    if (oneWay) {
      const body = rect.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    }
    this.solids.push(rect);
  }

  private buildPlatform({ x, y, w, h, kind }: PlatformData): void {
    const theme = THEMES[this.cfg.level.theme];
    const columns = Math.ceil(w / 32);
    const pick = (set: readonly number[], i: number) => set[i === 0 ? 0 : i === columns - 1 ? 2 : 1];
    if (kind === "ledge") {
      for (let i = 0; i < columns; i += 1) this.tile(x + i * 32, y, pick([16, 17, 18], i));
      this.solid(x, y, w, 14, true);
      return;
    }
    const height = h ?? CFG.height - y + 4;
    for (let i = 0; i < columns; i += 1) {
      for (let row = 0; row * 32 < height; row += 1) {
        this.tile(x + i * 32, y + row * 32, kind === "wall" ? 23 : pick(row === 0 ? theme.top : theme.fill, i));
      }
    }
    this.solid(x, y, w, height, false);
  }

  private buildMover(x: number, y: number, w: number, range: number, speed: number): void {
    const rect = createActor(this, x + w / 2, y + 16, w, 16);
    rect.body.setAllowGravity(false).setImmovable(true).setVelocityX(speed);
    rect.body.checkCollision.down = rect.body.checkCollision.left = rect.body.checkCollision.right = false;
    const tiles: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < w / 32; i += 1) {
      tiles.push(this.add.image(-w / 2 + i * 32, 0, "tiles", i === 0 ? 16 : i === w / 32 - 1 ? 18 : 17).setOrigin(0, 0));
    }
    const view = this.add.container(x + w / 2, y, tiles).setDepth(3);
    this.movers.push({ rect, view, min: x + w / 2, max: x + w / 2 + range, speed });
  }

  private buildHazard(x: number, w: number): void {
    const cloud = this.add.rectangle(x + w / 2, G - 20, w, 40, 0x7c6f9b, 0.55).setStrokeStyle(2, 0x4c1d95).setDepth(4);
    this.tweens.add({ targets: cloud, alpha: 0.35, yoyo: true, repeat: -1, duration: 600 });
    this.zones.push({ rect: cloud, warn: 0, active: Number.POSITIVE_INFINITY });
  }

  private addColliders(actor: Actor): void {
    this.physics.add.collider(actor, this.solids);
    for (const mover of this.movers) this.physics.add.collider(actor, mover.rect);
  }

  // ---------- putaran utama ----------

  update(_time: number, rawDelta: number): void {
    const delta = Math.min(rawDelta, 50);
    const { input, host } = this.cfg;
    if (input.consume("pause") && !this.over) {
      host.pauseRequest();
      return;
    }
    for (const layer of this.layers) layer.sprite.tilePositionX = this.cameras.main.scrollX * layer.factor;
    this.updateMovers();
    if (this.over) return;

    this.player.update(delta, input);
    this.handleWeapons(delta);
    this.player.animate();
    for (const enemy of this.enemies) {
      enemy.update(delta, this.player, (x, y, vx) => this.enemyShot(x, y, vx, 0, { destructible: true }));
    }
    this.boss?.update(delta);
    this.updateShots(delta);
    this.updateZones(delta);
    this.updateContacts();
    this.updatePickups();
    this.updateTriggers();

    if (this.player.y > CFG.height + 120) this.fall();
    if (this.player.hp <= 0) this.lose();

    this.hudClock -= delta;
    if (this.hudClock <= 0) {
      this.hudClock = 100;
      this.emitHud();
    }
  }

  private updateMovers(): void {
    for (const mover of this.movers) {
      if (mover.rect.x >= mover.max) mover.rect.body.setVelocityX(-mover.speed);
      else if (mover.rect.x <= mover.min) mover.rect.body.setVelocityX(mover.speed);
      mover.view.setPosition(mover.rect.x, mover.rect.y - 8);
    }
  }

  private handleWeapons(delta: number): void {
    const { input, weapons, host } = this.cfg;
    weapons.tick(delta);
    this.assistCooldown = Math.max(0, this.assistCooldown - delta);
    const step = input.consume("next") ? 1 : input.consume("prev") ? -1 : 0;
    if (step !== 0) {
      const id = weapons.cycle(step);
      host.weapon(id);
      host.toast(`Senjata: ${WEAPONS[id].name}`);
      this.hudClock = 0;
    }
    if (input.consume("sword")) this.slash();
    const pressed = input.consume("shoot");
    // Blaster boleh menembak otomatis saat ditahan; senjata lain satu tekanan satu serangan.
    if (pressed || (weapons.active === "blaster" && input.isDown("shoot"))) this.fire(pressed);
    if (input.consume("assist")) this.assist();
  }

  private slash(): void {
    const { weapons } = this.cfg;
    if (weapons.use("sword", this.player.energy) === null) return;
    const player = this.player;
    player.pose("guardian-slash", 240);
    const left = player.facing > 0 ? player.x - 6 : player.x - 90;
    const box = new Phaser.Geom.Rectangle(left, player.y - 56, 96, 92);
    const damage = WEAPONS.sword.damage;
    for (const enemy of this.enemies) {
      if (enemy.alive && Phaser.Geom.Intersects.RectangleToRectangle(box, enemy.actor.getBounds())) this.hitEnemy(enemy, damage);
    }
    this.hitBoss(box, damage, "sword");
    for (const shot of [...this.shots]) {
      if (!shot.weapon && shot.destructible && Phaser.Geom.Intersects.RectangleToRectangle(box, this.boxOf(shot))) this.removeShot(shot, true);
    }
  }

  private fire(pressed: boolean): void {
    const { weapons, host } = this.cfg;
    const id = weapons.active;
    const player = this.player;
    const cost = weapons.use(id, player.energy);
    if (cost === null) {
      if (pressed && player.energy < WEAPONS[id].cost) host.toast("Energi belum cukup");
      return;
    }
    player.energy -= cost;
    player.pose("hero-shoot", 180);
    const dir = player.facing;
    const x = player.x + dir * 34;
    const y = player.y - 2;
    const base = { weapon: id, damage: WEAPONS[id].damage, destructible: false, homing: false, grow: 0, hit: new Set<object>() };

    if (id === "blaster") {
      const sprite = this.add.sprite(x, y, "shot-blaster").play("shot-blaster");
      this.addShot({ ...base, sprite, vx: dir * 660, vy: 0, life: 900, w: 20, h: 16, pierce: false, solid: true });
    } else if (id === "aero") {
      const sprite = this.add.sprite(x, y, "shot-aero").play("shot-aero").setFlipX(dir < 0);
      this.addShot({ ...base, sprite, vx: dir * 780, vy: 0, life: 1100, w: 56, h: 32, pierce: true, solid: true });
    } else if (id === "pulse") {
      const sprite = this.add.sprite(x, y - 6, "shot-pulse").setFlipX(dir < 0).setScale(0.6);
      this.addShot({ ...base, sprite, vx: dir * 390, vy: 0, life: 1000, w: 30, h: 56, pierce: true, solid: false, grow: 1.1 });
    } else if (id === "hope") {
      const sprite = this.add.sprite(x + dir * 260, y, "shot-hope").setDisplaySize(520, 32);
      this.addShot({ ...base, sprite, vx: 0, vy: 0, life: 520, w: 520, h: 30, pierce: true, solid: false });
    }
  }

  private assist(): void {
    if (this.assistCooldown > 0) return;
    this.assistCooldown = CFG.assist.cooldownMs;
    const view = this.cameras.main.worldView;
    this.jakir.strike(this.player.x - 60 * this.player.facing, this.player.x + 420 * this.player.facing);
    this.player.invulnerable = Math.max(this.player.invulnerable, CFG.assist.shieldMs);
    const shield = this.add.sprite(this.player.x, this.player.y, "shield-fx").setDepth(11).play("shield-fx");
    shield.once("animationcomplete", () => shield.destroy());
    for (const shot of [...this.shots]) if (!shot.weapon) this.removeShot(shot, true);
    for (const enemy of this.enemies) if (enemy.alive && view.contains(enemy.actor.x, enemy.actor.y)) this.hitEnemy(enemy, CFG.assist.damage);
    if (this.boss) this.hitBoss(this.boss.hitbox, CFG.assist.damage, "blaster");
    this.cfg.host.toast("JAKIR: Aku bantu lindungi!");
  }

  private hitEnemy(enemy: Enemy, damage: number): void {
    if (!enemy.hit(damage)) return;
    this.germs += 1;
    this.score += 50;
    this.player.energy = Math.min(CFG.player.maxEnergy, this.player.energy + 2);
  }

  private hitBoss(box: Phaser.Geom.Rectangle, damage: number, weapon: WeaponId): boolean {
    const boss = this.boss;
    if (!boss?.active) return false;
    for (const decoy of boss.decoyBoxes) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(box, decoy.box)) {
        decoy.pop();
        this.cfg.host.toast("Itu hanya ilusi!");
        return true;
      }
    }
    if (!Phaser.Geom.Intersects.RectangleToRectangle(box, boss.hitbox)) return false;
    const result = boss.damage(damage, weapon);
    if (result === "phase") {
      this.clearHazards();
      this.say(BOSS_PHASE[boss.def.id], "normal");
    } else if (result === "dead") {
      this.win();
    }
    this.hudClock = 0;
    return result !== "none";
  }

  // ---------- proyektil dan zona ----------

  private addShot(shot: Shot): void {
    shot.sprite.setDepth(9);
    this.shots.push(shot);
  }

  private enemyShot(x: number, y: number, vx: number, vy: number, options: ShotOptions = {}): void {
    const texture = options.texture ?? "shot-enemy";
    const sprite = this.add.sprite(x, y, texture).setFlipX(texture === "shot-gust" && vx < 0);
    const gust = texture === "shot-gust";
    this.addShot({
      sprite, vx, vy, life: options.life ?? 4000, w: gust ? 40 : 18, h: gust ? 22 : 18, weapon: null, damage: 1,
      pierce: false, solid: false, destructible: options.destructible ?? false, homing: options.homing ?? false, grow: 0, hit: new Set(),
    });
  }

  private boxOf(shot: Shot): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(shot.sprite.x - shot.w / 2, shot.sprite.y - shot.h / 2, shot.w, shot.h);
  }

  private removeShot(shot: Shot, effect: boolean): void {
    const index = this.shots.indexOf(shot);
    if (index < 0) return;
    this.shots.splice(index, 1);
    if (effect) {
      const fx = this.add.sprite(shot.sprite.x, shot.sprite.y, "impact").setDepth(12).play("impact");
      fx.once("animationcomplete", () => fx.destroy());
    }
    shot.sprite.destroy();
  }

  private updateShots(delta: number): void {
    const seconds = delta / 1000;
    const intersects = Phaser.Geom.Intersects.RectangleToRectangle;
    for (const shot of [...this.shots]) {
      if (!this.shots.includes(shot)) continue;
      shot.life -= delta;
      if (shot.homing && shot.life > 1200) {
        const angle = Math.atan2(this.player.y - shot.sprite.y, this.player.x - shot.sprite.x);
        shot.vx = Phaser.Math.Linear(shot.vx, Math.cos(angle) * 150, 0.04);
        shot.vy = Phaser.Math.Linear(shot.vy, Math.sin(angle) * 150, 0.04);
      }
      shot.sprite.x += shot.vx * seconds;
      shot.sprite.y += shot.vy * seconds;
      if (shot.grow) {
        const scale = Math.min(1.5, shot.sprite.scaleY + shot.grow * seconds);
        shot.sprite.setScale(scale);
        shot.w = 36 * scale;
        shot.h = 90 * scale;
      }
      if (shot.weapon === "hope") shot.sprite.setPosition(this.player.x + Math.sign(shot.sprite.x - this.player.x) * 294, this.player.y - 2);
      if (shot.life <= 0 || shot.sprite.y > CFG.height + 40 || shot.sprite.y < -80) {
        this.removeShot(shot, false);
        continue;
      }
      const box = this.boxOf(shot);
      if (!shot.weapon) {
        if (intersects(box, this.player.actor.getBounds()) && this.player.dashTime <= 0) {
          if (this.player.damage(shot.damage, shot.sprite.x)) this.removeShot(shot, true);
        }
        continue;
      }
      if (shot.solid && this.solids.some((s) => (s.body as Phaser.Physics.Arcade.StaticBody).checkCollision.left && intersects(box, s.getBounds()))) {
        this.removeShot(shot, true);
        continue;
      }
      // Pulse dan Hope menghapus proyektil musuh.
      if (shot.weapon === "pulse" || shot.weapon === "hope") {
        for (const other of [...this.shots]) if (!other.weapon && intersects(box, this.boxOf(other))) this.removeShot(other, true);
      } else {
        const blocker = this.shots.find((other) => !other.weapon && other.destructible && intersects(box, this.boxOf(other)));
        if (blocker) {
          this.removeShot(blocker, true);
          if (!shot.pierce) {
            this.removeShot(shot, false);
            continue;
          }
        }
      }
      let used = false;
      for (const enemy of this.enemies) {
        if (!enemy.alive || shot.hit.has(enemy) || !intersects(box, enemy.actor.getBounds())) continue;
        shot.hit.add(enemy);
        this.hitEnemy(enemy, shot.weapon === "hope" ? 5 : shot.damage);
        used = true;
        if (!shot.pierce) break;
      }
      const boss = this.boss;
      if (boss && !(used && !shot.pierce) && !shot.hit.has(boss)) {
        if (this.hitBoss(box, shot.weapon === "hope" ? 7 : shot.damage, shot.weapon)) {
          shot.hit.add(boss);
          used = true;
        }
      }
      if (used && !shot.pierce) this.removeShot(shot, true);
    }
  }

  private warnZone(x: number, y: number, w: number, h: number, warn: number, active: number): void {
    const rect = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0xf59e0b, 0.25).setStrokeStyle(2, 0xf59e0b).setDepth(6);
    this.zones.push({ rect, warn, active });
  }

  private updateZones(delta: number): void {
    for (const zone of [...this.zones]) {
      if (zone.warn > 0) {
        zone.warn -= delta;
        if (zone.warn <= 0 && zone.active > 0) zone.rect.setFillStyle(0xef4444, 0.65).setStrokeStyle(2, 0xfef2f2);
      } else {
        zone.active -= delta;
        if (zone.active > 0 && Phaser.Geom.Intersects.RectangleToRectangle(zone.rect.getBounds(), this.player.actor.getBounds())) {
          this.player.damage(1, zone.rect.x);
        }
      }
      if (zone.warn <= 0 && zone.active <= 0) {
        zone.rect.destroy();
        this.zones.splice(this.zones.indexOf(zone), 1);
      }
    }
  }

  private clearHazards(): void {
    for (const shot of [...this.shots]) if (!shot.weapon) this.removeShot(shot, true);
    for (const zone of [...this.zones]) {
      if (zone.active === Number.POSITIVE_INFINITY) continue;
      zone.rect.destroy();
      this.zones.splice(this.zones.indexOf(zone), 1);
    }
  }

  private updateContacts(): void {
    const body = this.player.actor.getBounds();
    for (const enemy of this.enemies) {
      if (enemy.alive && Phaser.Geom.Intersects.RectangleToRectangle(body, enemy.actor.getBounds())) {
        this.player.damage(1, enemy.actor.x);
      }
    }
    if (this.boss?.active && Phaser.Geom.Intersects.RectangleToRectangle(body, this.boss.hitbox)) {
      this.player.damage(1, this.boss.sprite.x);
    }
  }

  private updatePickups(): void {
    const body = this.player.actor.getBounds();
    for (const item of [...this.pickups]) {
      if (!Phaser.Geom.Intersects.RectangleToRectangle(body, item.view.getBounds())) continue;
      this.pickups.splice(this.pickups.indexOf(item), 1);
      item.view.destroy();
      this.score += 20;
      const { kind, info } = item.data;
      if (kind === "health") this.player.hp = Math.min(CFG.player.maxHealth, this.player.hp + 3);
      if (kind === "energy") this.player.energy = CFG.player.maxEnergy;
      if (kind === "shield") this.player.invulnerable = 4000;
      if (kind === "knowledge" && info) {
        this.knowledge += 1;
        this.score += 80;
        this.cfg.host.knowledge(info);
        const note = KNOWLEDGE[info];
        this.say([{ speaker: "jakir", text: `${note.title}. ${note.text}` }], "normal");
      }
      this.hudClock = 0;
    }
  }

  // ---------- cerita ----------

  /** Dialog yang datang bersamaan diantrekan supaya tidak saling menimpa. */
  private say(lines: DialogueLine[], style: DialogueStyle, done?: () => void): void {
    this.talks.push({ lines, style, done });
    if (this.talks.length === 1) this.nextTalk();
  }

  private nextTalk(): void {
    const talk = this.talks[0];
    this.cfg.input.clear();
    this.emitHud();
    this.scene.pause();
    this.cfg.host.dialogue(talk.lines, talk.style, () => {
      this.cfg.input.clear();
      this.talks.shift();
      this.scene.resume();
      talk.done?.();
      if (this.talks.length > 0) this.nextTalk();
    });
  }

  private updateTriggers(): void {
    const { level } = this.cfg;
    if (!this.checkpoint && this.player.x >= level.checkpointX) {
      this.checkpoint = true;
      this.safeX = level.checkpointX;
      this.checkpointView.setFrame(1);
      this.player.hp = CFG.player.maxHealth;
      this.cfg.host.checkpoint(level.id);
      this.say([{ speaker: "jakir", text: "Checkpoint aktif dan energimu kupulihkan. Batuk berkepanjangan? Periksakan ke tenaga kesehatan." }], "normal");
      return;
    }
    const next = level.triggers.find((t) => !this.fired.has(t.dialogue) && this.player.x >= t.x);
    if (next && this.player.actor.body.blocked.down) {
      this.fired.add(next.dialogue);
      if (next.jakir) this.jakir.appear(this.player.x + 70, this.player.actor.body.bottom, false);
      this.player.actor.body.setVelocityX(0);
      this.player.sprite.play("hero-idle", true);
      this.say(DIALOGUES[next.dialogue], "normal", () => this.jakir.leave());
      return;
    }
    if (!this.bossStarted && this.player.x >= level.arenaX + 120 && this.player.actor.body.blocked.down) this.startBoss();
  }

  private startBoss(): void {
    const { level } = this.cfg;
    const left = level.arenaX;
    this.bossStarted = true;
    this.over = true; // tahan kontrol selama kedatangan bos
    this.player.actor.body.setVelocity(0, 0);
    this.player.sprite.play("hero-idle", true);
    this.cameras.main.stopFollow();
    this.cameras.main.pan(left + CFG.width / 2, CFG.height / 2, 700, "Sine.easeInOut");
    this.solid(left - 32, -200, 32, G + 200, false);
    this.solid(left + CFG.width, -200, 32, G + 200, false);
    this.physics.add.collider(this.player.actor, this.solids.slice(-2));

    const context: BossContext = {
      arenaLeft: left,
      target: () => ({ x: this.player.x, y: this.player.y }),
      shot: (x, y, vx, vy, options) => this.enemyShot(x, y, vx, vy, options),
      zone: (x, y, w, h, warn, active) => this.warnZone(x, y, w, h, warn, active),
      shake: () => this.cameras.main.shake(140, 0.006),
    };
    const boss = new Boss(this, BOSSES[level.boss], context);
    this.boss = boss;
    boss.enter(() => {
      this.jakir.appear(left + 60, G, true);
      this.say(BOSS_INTRO[level.boss], "boss", () => {
        this.jakir.leave();
        boss.active = true;
        this.over = false;
      });
    });
  }

  // ---------- akhir ----------

  private fall(): void {
    this.player.hp = Math.max(0, this.player.hp - 2);
    this.player.actor.body.reset(this.safeX, G - 120);
    this.player.invulnerable = CFG.player.invulnerabilityMs;
    this.cfg.host.toast("Hati-hati! Kembali ke titik aman.");
  }

  private result(won: boolean): void {
    this.cfg.host.end({
      level: this.cfg.level.id, won, germs: this.germs, knowledge: this.knowledge, checkpoint: this.checkpoint,
      score: this.score + (won ? 1000 + this.player.hp * 100 : 0),
    });
  }

  private lose(): void {
    if (this.over) return;
    this.over = true;
    this.emitHud();
    this.player.actor.body.setVelocity(0, 0);
    this.player.sprite.setOrigin(0.5, 91 / 96).setAlpha(1).play("hero-defeat");
    if (this.boss) this.boss.active = false;
    this.time.delayedCall(1300, () => this.result(false));
  }

  private win(): void {
    const boss = this.boss;
    if (!boss || this.over) return;
    this.over = true;
    this.score += 500;
    this.clearHazards();
    this.player.actor.body.setVelocity(0, 0);
    this.player.invulnerable = 0;
    this.player.sprite.setOrigin(0.5, 91 / 96).setAlpha(1).play("hero-victory");
    boss.defeat(() => {
      this.jakir.appear(this.player.x - 70 * this.player.facing, this.player.actor.body.bottom, this.player.facing > 0);
      this.say(BOSS_OUTRO[boss.def.id], "boss", () => this.result(true));
    });
  }

  private emitHud(): void {
    const { weapons, host } = this.cfg;
    const boss = this.boss;
    host.hud({
      hp: this.player.hp, maxHp: CFG.player.maxHealth,
      energy: Math.floor(this.player.energy), maxEnergy: CFG.player.maxEnergy,
      weapon: weapons.active, owned: weapons.owned, score: this.score, knowledge: this.knowledge,
      assist: 1 - this.assistCooldown / CFG.assist.cooldownMs,
      boss: boss ? { name: boss.def.name, hp: Math.ceil(boss.hp), max: boss.def.hp, phase: boss.phase + 1 } : null,
    });
  }
}
