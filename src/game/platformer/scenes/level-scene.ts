import Phaser from "phaser";
import { ALLIES, Ally } from "../systems/allies";
import { Puzzle } from "../systems/puzzles";
import { preloadAssets, registerAnimations } from "../assets";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { BOSSES } from "../data/bosses";
import { BOSS_INTRO, BOSS_OUTRO, BOSS_PHASE, DEATH_LINES, DIALOGUES, KNOWLEDGE } from "../data/dialogues";
import { WEAPONS } from "../data/weapons";
import { Boss, type BossContext } from "../entities/boss";
import { Enemy } from "../entities/enemy";
import { Jakir } from "../entities/jakir";
import { Player } from "../entities/player";
import { audio } from "../systems/audio";
import { Combat } from "../systems/combat";
import { World } from "../systems/hazards";
import type { InputManager } from "../systems/input";
import { guardianOverdrive } from "../systems/ultimate";
import type { WeaponInventory } from "../systems/weapon-system";
import type { AllyId, Buff, PickupKind, PuzzleData, SiegeData, DialogueLine, DialogueStyle, EnemyData, LevelDefinition, PickupData, SceneHost } from "../types";

export type LevelSceneData = {
  level: LevelDefinition;
  /** 0 = dari awal, n = dari checkpoint ke-n. */
  checkpoint: number;
  input: InputManager;
  weapons: WeaponInventory;
  host: SceneHost;
  calm: boolean;
};

const G = CFG.groundY;

export default class LevelScene extends Phaser.Scene {
  private cfg!: LevelSceneData;
  private player!: Player;
  private jakir!: Jakir;
  private world!: World;
  private combat!: Combat;
  private boss: Boss | null = null;
  private bossStarted = false;
  private enemies: Enemy[] = [];
  private pickups: { view: Phaser.GameObjects.Image; data: PickupData }[] = [];
  private posts: Phaser.GameObjects.Sprite[] = [];
  private background!: Phaser.GameObjects.TileSprite;
  private fired = new Set<string>();
  private talks: { lines: DialogueLine[]; style: DialogueStyle; done?: () => void }[] = [];
  private score = 0;
  private knowledge = 0;
  private germs = 0;
  private assistCooldown = 0;
  private shootHeld = 0;
  private swordBuffer = 0;
  private hudClock = 0;
  private reached = 0;
  private safe: { x: number; y: number } = { x: 100, y: G };
  private over = false;
  private siege: { data: SiegeData; wave: number; foes: Enemy[]; pending: boolean; open: (() => void)[] } | null = null;
  private cleared = new Set<SiegeData>();
  private floor = 0;
  private ally!: Ally;
  private puzzles: Puzzle[] = [];
  private room: Puzzle | null = null;
  private combo = 0;
  private bestCombo = 0;
  private comboTime = 0;
  private magnet = 0;
  private stomp = 0;
  private gate!: Phaser.GameObjects.Sprite;

  constructor() {
    super("level");
  }

  init(data: LevelSceneData): void {
    this.cfg = data;
    this.boss = null;
    this.bossStarted = false;
    this.enemies = [];
    this.pickups = [];
    this.posts = [];
    this.fired = new Set();
    this.talks = [];
    this.score = 0;
    this.knowledge = 0;
    this.germs = 0;
    this.assistCooldown = 0;
    this.shootHeld = 0;
    this.swordBuffer = 0;
    this.hudClock = 0;
    this.over = false;
    this.siege = null;
    this.cleared = new Set();
    this.puzzles = [];
    this.room = null;
    this.combo = 0;
    this.bestCombo = 0;
    this.comboTime = 0;
    this.magnet = 0;
    this.stomp = 0;
    this.reached = Math.min(data.checkpoint, data.level.checkpoints.length);
    this.safe = { x: this.reached ? data.level.checkpoints[this.reached - 1] : 100, y: G };
  }

  preload(): void {
    preloadAssets(this);
    this.load.on("loaderror", (file: Phaser.Loader.File) => console.error("Aset gagal dimuat:", file.key));
  }

  create(): void {
    registerAnimations(this);
    const { level, weapons } = this.cfg;
    const width = level.arenaX + CFG.width;
    this.physics.world.setBounds(0, level.top - 400, width, CFG.height - level.top + 800);
    this.background = this.add.tileSprite(0, -4, CFG.width, 544, `bg-${level.theme}`).setOrigin(0).setScrollFactor(0).setDepth(-20);

    this.world = new World(this, level);
    for (const data of level.pickups) {
      const texture = data.kind === "ally" ? `pickup-${data.info}` : `pickup-${data.kind}`;
      const view = this.add.image(data.x, data.y, texture).setDisplaySize(data.kind === "chest" ? 52 : 42, data.kind === "chest" ? 46 : 42).setDepth(5);
      this.tweens.add({ targets: view, y: data.y - 7, yoyo: true, repeat: -1, duration: 700, ease: "Sine.easeInOut" });
      this.pickups.push({ view, data });
    }
    level.checkpoints.forEach((x, i) => {
      this.posts.push(this.add.sprite(x, G + 4, "checkpoint-post", i < this.reached ? 1 : 0).setOrigin(0.5, 1).setDepth(1));
    });
    this.gate = this.add.sprite(level.arenaX - 70, G + 4, "exit-gate", 0).setOrigin(0.5, 1).setDepth(1);

    this.player = new Player(this, this.safe.x);
    this.player.weapon = weapons.active;
    this.jakir = new Jakir(this);
    this.world.addActor(this.player.actor);
    this.combat = new Combat(this, weapons, {
      player: this.player,
      world: this.world,
      enemies: () => this.enemies,
      boss: () => this.boss,
      bossResult: (result) => this.bossResult(result),
      killed: (enemy) => this.killed(enemy),
      toast: (message) => this.cfg.host.toast(message),
      strikeWorld: (box) => this.puzzles.some((puzzle) => puzzle.strike(box)),
    });
    this.ally = new Ally(this, {
      player: this.player,
      enemies: () => this.enemies,
      strike: (box, damage) => {
        for (const enemy of this.enemies) {
          if (enemy.alive && Phaser.Geom.Intersects.RectangleToRectangle(box, enemy.actor.getBounds())) this.combat.damageEnemy(enemy, damage);
        }
        this.combat.damageBoss(box, damage, "special", false);
      },
      block: (box) => this.combat.blockShots(box),
      pull: (x, y, radius) => this.pull(x, y, radius),
    });
    for (const data of level.puzzles) {
      if (data.x < this.safe.x) continue;
      const open = this.world.gate(data.x + 928);
      this.puzzles.push(new Puzzle(this, data, open, {
        wrong: (puzzle, mistakes) => this.puzzleWrong(puzzle, mistakes),
        solved: () => {
          this.score += 500;
          this.cfg.host.toast("Teka-teki terpecahkan! +500");
          this.time.delayedCall(900, () => this.releaseRoom());
          this.hudClock = 0;
        },
      }));
    }

    this.cameras.main.scrollY = this.floor;
    for (const data of level.enemies) if (data.x > this.safe.x + 200) this.addEnemy(data);
    if (this.reached) for (const trigger of level.triggers) if (trigger.x <= this.safe.x) this.fired.add(trigger.dialogue);

    // Di layar sentuh kamera dibuat lebih rendah agar tombol menutupi tanah, bukan karakter.
    this.floor = window.matchMedia("(pointer: coarse)").matches ? 80 : 0;
    for (const siege of level.sieges) if (siege.x < this.safe.x) this.cleared.add(siege);
    this.cameras.main.setBounds(0, level.top, width, CFG.height - level.top + this.floor);
    this.cameras.main.startFollow(this.player.actor, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(100, 120);
    this.cameras.main.setFollowOffset(-80, 0);

    const sync = () => {
      this.player.sync();
      for (const enemy of this.enemies) if (enemy.alive) enemy.sync();
    };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, sync);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, sync));
    this.cfg.input.clear();
    audio.music(level.id);
    this.emitHud();
  }

  private addEnemy(data: EnemyData): Enemy {
    const enemy = new Enemy(this, data, this.cfg.level.order);
    this.world.addActor(enemy.actor);
    this.enemies.push(enemy);
    return enemy;
  }

  // ---------- pengepungan ----------

  private updateSiege(): void {
    const { level, host } = this.cfg;
    if (!this.siege) {
      const data = level.sieges.find((item) => !this.cleared.has(item) && this.player.x >= item.x + 400 && this.player.x < item.x + 900);
      if (!data || !this.player.grounded) return;
      this.siege = { data, wave: 0, foes: [], pending: false, open: [this.world.gate(data.x), this.world.gate(data.x + 928)] };
      this.cameras.main.stopFollow();
      this.cameras.main.pan(data.x + 480, CFG.height / 2 + this.floor, 450, "Sine.easeInOut");
      audio.play("warn");
      host.toast("Pengepungan! Kalahkan semua kuman.");
      this.nextWave();
      if (!this.fired.has("siege-first") && level.order === 1) {
        this.fired.add("siege-first");
        this.say(DIALOGUES["siege-first"], "normal");
      }
      return;
    }
    const siege = this.siege;
    if (siege.pending) return;
    // Pengaman: musuh yang keluar arena dianggap kalah agar pintu tidak terkunci selamanya.
    for (const foe of siege.foes) {
      if (foe.alive && (foe.actor.y > 700 || foe.actor.x < siege.data.x - 60 || foe.actor.x > siege.data.x + 1020)) foe.hit(9999);
    }
    if (siege.foes.some((foe) => foe.alive)) return;
    if (siege.wave < siege.data.waves.length) {
      this.nextWave();
      return;
    }
    siege.open.forEach((open) => open());
    this.cleared.add(siege.data);
    this.siege = null;
    this.score += 300;
    this.player.hp = Math.min(CFG.player.maxHealth, this.player.hp + 2);
    audio.play("unlock");
    host.toast("Jalan terbuka! Nyawa +2");
    this.cameras.main.panEffect.reset();
    this.cameras.main.startFollow(this.player.actor, true, 0.12, 0.12);
    this.cameras.main.setFollowOffset(-80, 0);
  }

  /** Tandai tempat muncul dulu, baru kumannya datang, supaya pemain sempat menghindar. */
  private nextWave(): void {
    const siege = this.siege;
    if (!siege) return;
    const kinds = siege.data.waves[siege.wave];
    siege.wave += 1;
    siege.pending = true;
    const left = siege.data.x;
    const side = this.player.x < left + 480 ? 1 : -1;
    const spots = kinds.map((kind, i) => ({
      kind,
      x: Phaser.Math.Clamp(left + 480 + side * (130 + i * 110), left + 70, left + 890),
      y: kind === "spiky" || kind === "drone" ? 290 : kind === "elite" ? 420 : 440,
    }));
    for (const spot of spots) {
      const mark = this.add.circle(spot.x, spot.y, 26).setStrokeStyle(4, 0xef4444).setDepth(11);
      this.tweens.add({ targets: mark, scale: 0.3, alpha: 0.2, duration: 700, onComplete: () => mark.destroy() });
    }
    this.time.delayedCall(720, () => {
      siege.foes = spots.map((spot) => {
        const foe = this.addEnemy({ x: left + 480, y: spot.y, kind: spot.kind, range: 400 });
        foe.actor.body.reset(spot.x, spot.y);
        return foe;
      });
      siege.pending = false;
    });
  }

  // ---------- putaran utama ----------

  update(_time: number, rawDelta: number): void {
    const delta = Math.min(rawDelta, 50);
    const { input, host } = this.cfg;
    if (input.consume("pause") && !this.over) {
      host.pauseRequest();
      return;
    }
    this.background.tilePositionX = this.cameras.main.scrollX * 0.25;
    if (this.over) return;

    const player = this.player;
    player.follow(this.world.slopeY(player.x));
    player.update(delta, input, this.world.ground(player), (direction) => this.world.climbable(player, direction));
    this.handleActions(delta);
    player.animate();
    const view = this.cameras.main.worldView;
    for (const enemy of this.enemies) {
      // Musuh yang jauh dari layar tidak perlu berpikir.
      if (!enemy.alive) continue;
      const near = enemy.actor.x > view.x - 500 && enemy.actor.x < view.right + 500;
      enemy.actor.body.enable = near;
      if (near) enemy.update(delta, player, (x, y, vx, vy) => this.combat.enemyShot(x, y, vx, vy, { destructible: true }));
    }
    this.boss?.update(delta);
    this.combat.update(delta);
    this.ally.update(delta);
    for (const puzzle of this.puzzles) puzzle.update(delta, player.x);
    this.updateBuffs(delta);
    this.world.update(delta, player);
    this.updateContacts();
    this.updatePickups();
    this.updateTriggers();
    this.updateSiege();
    this.updateRoom();

    this.safe = this.world.safeSpot(player) ?? this.safe;
    if (Number(this.gate.frame.name) === 0 && player.x > this.cfg.level.arenaX - 360) {
      this.gate.setFrame(1);
      this.tweens.add({ targets: this.gate, scaleX: 1.12, scaleY: 1.12, yoyo: true, duration: 180 });
      audio.play("unlock");
    }
    if (player.y > CFG.height + 100) this.fall();
    if (player.hp <= 0) this.lose();
    else if (player.hp <= 3 && !this.fired.has("low-health") && player.grounded) {
      this.fired.add("low-health");
      this.say(DIALOGUES["low-health"], "normal");
    }

    this.hudClock -= delta;
    if (this.hudClock <= 0) {
      this.hudClock = 90;
      this.emitHud();
    }
  }

  /** Kamera berhenti di tengah ruang teka-teki agar papan dan semua objek terlihat utuh. */
  private updateRoom(): void {
    if (this.siege || this.bossStarted) return;
    const { x } = this.player;
    const inside = this.puzzles.find((z) => x >= z.data.x + 40 && x < z.data.x + (z.done ? 640 : 930));
    if (inside === this.room) return;
    if (inside && !inside.done) {
      this.room = inside;
      this.cameras.main.stopFollow();
      this.cameras.main.pan(inside.data.x + 480, CFG.height / 2 + this.floor, 420, "Sine.easeInOut", true);
    } else if (!inside) {
      this.releaseRoom();
    }
  }

  private releaseRoom(): void {
    if (!this.room) return;
    this.room = null;
    this.cameras.main.panEffect.reset();
    this.cameras.main.startFollow(this.player.actor, true, 0.12, 0.12);
    this.cameras.main.setFollowOffset(-80, 0);
  }

  private updateBuffs(delta: number): void {
    this.magnet = Math.max(0, this.magnet - delta);
    this.comboTime = Math.max(0, this.comboTime - delta);
    if (this.comboTime <= 0) this.combo = 0;
    if (this.magnet > 0) this.pull(this.player.x, this.player.y, 300);
    // Wujud raksasa melindas kuman yang tersentuh.
    this.stomp = Math.max(0, this.stomp - delta);
    if (this.player.giant <= 0 || this.stomp > 0) return;
    this.stomp = 350;
    const box = new Phaser.Geom.Rectangle(this.player.x - 55, this.player.y - 80, 110, 130);
    for (const enemy of this.enemies) {
      if (enemy.alive && Phaser.Geom.Intersects.RectangleToRectangle(box, enemy.actor.getBounds())) this.combat.damageEnemy(enemy, 6);
    }
    this.combat.damageBoss(box, 3, "special", false);
  }

  private pull(x: number, y: number, radius: number): void {
    for (const item of this.pickups) {
      if (item.data.kind === "ally" || Phaser.Math.Distance.Between(x, y, item.view.x, item.view.y) > radius) continue;
      this.tweens.killTweensOf(item.view);
      item.view.x = Phaser.Math.Linear(item.view.x, x, 0.1);
      item.view.y = Phaser.Math.Linear(item.view.y, y, 0.1);
    }
  }

  private puzzleWrong(puzzle: PuzzleData, mistakes: number): void {
    this.cfg.host.toast("Belum tepat, coba lagi.");
    if (puzzle.kind === "riddle") {
      for (const dx of [640, 800]) this.addEnemy({ x: puzzle.x + dx, y: 440, kind: "small", range: 60 });
    }
    if (mistakes === 3) this.say(DIALOGUES["puzzle-hint"], "normal");
  }

  /** Efek barang istimewa dan peti. */
  private reward(kind: PickupKind, info?: string): void {
    const player = this.player;
    const host = this.cfg.host;
    if (kind === "chest") {
      audio.play("chest");
      const options: [PickupKind, string?][] = [["giant"], ["spirit"], ["speed"], ["magnet"], ["ultimate"], ["health"], ["ally", Phaser.Utils.Array.GetRandom(Object.keys(ALLIES))]];
      const [next, extra] = Phaser.Utils.Array.GetRandom(options);
      this.reward(next, extra);
      return;
    }
    if (kind === "health") player.hp = Math.min(CFG.player.maxHealth, player.hp + 4);
    if (kind === "energy") player.energy = CFG.player.maxEnergy;
    if (kind === "shield") player.shield = 6000;
    if (kind === "ultimate") this.combat.charge(50);
    if (kind === "giant") { player.giant = 12000; audio.play("transform"); host.toast("Wujud Raksasa! Lindas kuman."); }
    if (kind === "spirit") { player.spirit = 10000; audio.play("transform"); host.toast("Wujud Roh! Kebal dan bisa terbang (tahan lompat)."); }
    if (kind === "speed") { player.speed = 12000; audio.play("item"); host.toast("Sepatu Kilat!"); }
    if (kind === "magnet") { this.magnet = 20000; audio.play("item"); host.toast("Magnet Sehat: barang tertarik."); }
    if (kind === "ally" && info && info in ALLIES) {
      const id = info as AllyId;
      this.ally.summon(id);
      const { name, skill } = ALLIES[id];
      host.toast(`${name} bergabung!`);
      if (!this.fired.has(`ally-${id}`)) {
        this.fired.add(`ally-${id}`);
        this.say([{ speaker: "jakir", text: `{nama}, kenalkan ${name}. Ia akan ${skill}.` }], "normal");
      }
    }
  }

  private handleActions(delta: number): void {
    const { input, weapons, host } = this.cfg;
    weapons.tick(delta);
    this.assistCooldown = Math.max(0, this.assistCooldown - delta);
    // Senjata bisa diganti dari menu jeda.
    this.player.weapon = weapons.active;
    if (input.consume("wheel")) {
      host.wheelRequest();
      return;
    }
    const slot = input.takeSlot();
    const picked = slot === null ? undefined : weapons.ranged[slot];
    const step = input.consume("next") ? 1 : input.consume("prev") ? -1 : 0;
    if (step !== 0 || picked) {
      if (picked) weapons.select(picked);
      const id = picked ?? weapons.cycle(step as 1 | -1);
      this.player.weapon = id;
      audio.play("select");
      host.weapon(id);
      host.toast(`Senjata: ${WEAPONS[id].name}`);
      this.hudClock = 0;
    }
    // Tekanan pedang disimpan sebentar supaya kombo terasa mulus.
    if (input.consume("sword")) this.swordBuffer = 260;
    if (this.swordBuffer > 0) this.swordBuffer = this.combat.slash() ? 0 : this.swordBuffer - delta;
    // Sekali tekan menembak sekali; ditahan lebih lama menjadi rentetan.
    if (input.consume("shoot")) this.combat.fire(true);
    this.shootHeld = input.isDown("shoot") ? this.shootHeld + delta : 0;
    if (this.shootHeld >= 240) this.combat.burst();
    else this.player.bursting = false;
    if (input.consume("ultimate")) {
      guardianOverdrive(this, weapons.active, {
        player: this.player, combat: this.combat, world: this.world, calm: this.cfg.calm,
        enemies: () => this.enemies, boss: () => this.boss, toast: (message) => host.toast(message),
      });
      this.hudClock = 0;
    }
    if (input.consume("assist")) this.assist();
  }

  private assist(): void {
    if (this.assistCooldown > 0 || this.jakir.busy) {
      this.cfg.host.toast(`JAKIR belum siap (${Math.ceil(this.assistCooldown / 1000)} dtk)`);
      return;
    }
    this.assistCooldown = CFG.assist.cooldownMs;
    this.player.invulnerable = Math.max(this.player.invulnerable, 2600);
    this.cfg.host.toast("JAKIR: Crimson Blade Tempest!");
    this.jakir.tempest({
      shake: (power) => { if (!this.cfg.calm) this.cameras.main.shake(220, power); },
      strike: (share) => {
        const view = this.cameras.main.worldView;
        this.combat.clearEnemyShots();
        for (const enemy of this.enemies) {
          if (enemy.alive && enemy.actor.x > view.x - 30 && enemy.actor.x < view.right + 30) {
            this.combat.damageEnemy(enemy, CFG.assist.damage * share * 2, false);
          }
        }
        if (this.boss) this.combat.damageBoss(null, this.boss.def.hp * CFG.assist.bossShare * share, "special", false);
      },
    });
  }

  private killed(enemy: Enemy): void {
    this.germs += 1;
    this.combo += 1;
    this.comboTime = 4500;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const base = enemy.kind === "elite" ? 400 : 50;
    this.score += Math.round(base * (1 + Math.min(20, this.combo - 1) * 0.2) * (this.magnet > 0 ? 2 : 1));
    this.player.energy = Math.min(CFG.player.maxEnergy, this.player.energy + 3);
  }

  private bossResult(result: "phase" | "dead"): void {
    const boss = this.boss;
    if (!boss) return;
    this.hudClock = 0;
    if (result === "dead") {
      this.win();
      return;
    }
    audio.play("phase");
    this.combat.clearEnemyShots();
    this.world.clearZones();
    this.cameras.main.flash(160, 255, 80, 80);
    this.say(BOSS_PHASE[boss.def.id], "normal");
  }

  private updateContacts(): void {
    const body = this.player.actor.getBounds();
    for (const enemy of this.enemies) {
      if (enemy.alive && enemy.frozen <= 0 && Phaser.Geom.Intersects.RectangleToRectangle(body, enemy.actor.getBounds())) {
        this.player.damage(enemy.kind === "elite" ? 2 : 1, enemy.actor.x);
      }
    }
    const boss = this.boss;
    if (boss?.active && !boss.hidden && Phaser.Geom.Intersects.RectangleToRectangle(body, boss.hitbox)) {
      this.player.damage(2, boss.sprite.x);
    }
  }

  private updatePickups(): void {
    const body = this.player.actor.getBounds();
    for (const item of [...this.pickups]) {
      if (!Phaser.Geom.Intersects.RectangleToRectangle(body, item.view.getBounds())) continue;
      this.pickups.splice(this.pickups.indexOf(item), 1);
      item.view.destroy();
      this.score += 20;
      audio.play("select");
      const { kind, info } = item.data;
      if (kind !== "knowledge") this.reward(kind, info);
      if (kind === "knowledge" && info) {
        this.knowledge += 1;
        this.score += 80;
        this.cfg.host.knowledge(info);
        const note = KNOWLEDGE[info];
        this.say([{ speaker: "jakir", text: `{nama}, ada catatan baru. ${note.title}: ${note.text}` }], "normal");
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
    const { level, host } = this.cfg;
    const player = this.player;
    const next = level.checkpoints[this.reached];
    if (next !== undefined && player.x >= next && player.grounded) {
      this.posts[this.reached].setFrame(1);
      this.reached += 1;
      player.hp = CFG.player.maxHealth;
      player.energy = CFG.player.maxEnergy;
      audio.play("checkpoint");
      host.checkpoint(level.id, this.reached);
      host.toast(`Checkpoint ${this.reached}/${level.checkpoints.length} aktif. Nyawa pulih.`);
    }
    const trigger = level.triggers.find((t) => !this.fired.has(t.dialogue) && player.x >= t.x);
    if (trigger && player.grounded) {
      this.fired.add(trigger.dialogue);
      const lines = DIALOGUES[trigger.dialogue];
      if (!lines) return;
      if (trigger.jakir) this.jakir.appear(player.x + 80, player.actor.body.bottom, false);
      player.actor.body.setVelocityX(0);
      this.say(lines, "normal", () => this.jakir.leave());
      return;
    }
    if (!this.bossStarted && player.x >= level.arenaX + 120 && player.grounded) this.startBoss();
  }

  private startBoss(): void {
    const { level } = this.cfg;
    const left = level.arenaX;
    this.bossStarted = true;
    this.over = true; // tahan kontrol selama kedatangan boss
    this.player.actor.body.setVelocity(0, 0);
    this.player.sprite.play("hero-idle", true);
    this.cameras.main.stopFollow();
    this.cameras.main.pan(left + CFG.width / 2, CFG.height / 2 + this.floor, 700, "Sine.easeInOut");
    this.cameras.main.fadeIn(350, 2, 6, 23);
    this.cfg.host.toast(`Gerbang boss: ${BOSSES[level.boss].name}`);
    this.world.wall(left - 32);
    this.world.wall(left + CFG.width);
    for (const enemy of this.enemies) if (enemy.alive && enemy.actor.x > left - 400) enemy.hit(999);
    audio.music(level.boss === "omega" ? "final" : "boss");

    const context: BossContext = {
      arenaLeft: left,
      target: () => ({ x: this.player.x, y: this.player.y }),
      shot: (x, y, vx, vy, options) => this.combat.enemyShot(x, y, vx, vy, options),
      zone: (x, y, w, h, warn, active, style) => this.world.zone(x, y, w, h, warn, active, style),
      spawn: (kind, x, y) => {
        if (this.enemies.filter((e) => e.alive && e.actor.x >= left).length < 3) this.addEnemy({ x, y, kind, range: 160 });
      },
      wind: (speed, ms) => this.world.wind(speed, ms),
      gravity: (scale, ms) => this.world.gravity(scale, ms),
      chill: (ms) => { this.player.frozen = ms; },
      shake: () => { if (!this.cfg.calm) this.cameras.main.shake(140, 0.006); },
      announce: (name) => {
        const boss = BOSSES[level.boss];
        const text = this.add.text(CFG.width / 2, 150, `${boss.name}: ${name.toUpperCase()}!`, { fontSize: "34px", fontStyle: "bold", color: "#fde047", stroke: "#7f1d1d", strokeThickness: 8 })
          .setOrigin(0.5).setScrollFactor(0).setDepth(30).setScale(2);
        this.tweens.add({ targets: text, scale: 1, duration: 220 });
        this.tweens.add({ targets: text, alpha: 0, delay: 1300, duration: 300, onComplete: () => text.destroy() });
        if (!this.cfg.calm) this.cameras.main.flash(200, 255, 60, 60);
      },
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
    this.player.actor.body.reset(this.safe.x, this.safe.y - 70);
    this.player.invulnerable = CFG.player.invulnerabilityMs;
    this.cameras.main.centerOn(this.safe.x, this.safe.y - 200 + this.floor);
    audio.play("hurt");
    this.cfg.host.toast("Kembali ke pijakan aman.");
  }

  private result(won: boolean): void {
    this.cfg.host.end({
      level: this.cfg.level.id, won, germs: this.germs, knowledge: this.knowledge, checkpoint: this.reached,
      combo: this.bestCombo, rank: won && this.player.hp >= 6 && this.bestCombo >= 5 ? "S" : won && this.player.hp >= 3 ? "A" : "B",
      score: this.score + (won ? 1500 + this.player.hp * 100 : 0),
    });
  }

  private lose(): void {
    if (this.over) return;
    this.over = true;
    this.emitHud();
    if (this.boss) this.boss.active = false;
    audio.music(null);
    const { x } = this.player;
    this.player.explode();
    this.ally.dismiss();
    if (!this.cfg.calm) this.cameras.main.shake(320, 0.012);
    // Tunggu ledakan selesai, baru JAKIR memanggil.
    this.time.delayedCall(1100, () => {
      this.jakir.appear(x + 40, this.safe.y, false);
      this.say(Phaser.Utils.Array.GetRandom(DEATH_LINES), "normal", () => this.result(false));
    });
  }

  private win(): void {
    const boss = this.boss;
    if (!boss || this.over) return;
    this.over = true;
    this.score += 500;
    this.combat.clearEnemyShots();
    this.world.clearZones();
    for (const enemy of this.enemies) if (enemy.alive && enemy.actor.x > this.cfg.level.arenaX) enemy.hit(999);
    this.player.actor.body.setVelocity(0, 0);
    this.player.invulnerable = 0;
    this.player.sprite.setOrigin(0.5, 91 / 96).setAlpha(1).play("hero-victory");
    audio.music(null);
    boss.defeat(() => {
      this.jakir.cheer(this.player.x - 70 * this.player.facing, this.player.actor.body.bottom, this.player.facing > 0);
      this.say(BOSS_OUTRO[boss.def.id], "boss", () => {
        audio.play("weapon-get");
        this.result(true);
      });
    });
  }

  private buffs(): Buff[] {
    const player = this.player;
    const list: Buff[] = [
      { id: "giant", label: "Raksasa", left: player.giant / 12000 },
      { id: "spirit", label: "Roh", left: player.spirit / 10000 },
      { id: "speed", label: "Kilat", left: player.speed / 12000 },
      { id: "magnet", label: "Magnet", left: this.magnet / 20000 },
      { id: "ally", label: this.ally.id ? ALLIES[this.ally.id].name : "", left: this.ally.left },
    ];
    return list.filter((item) => item.left > 0);
  }

  private emitHud(): void {
    const { weapons, host, level } = this.cfg;
    const boss = this.boss;
    const player = this.player;
    host.hud({
      hp: player.hp, maxHp: CFG.player.maxHealth,
      energy: Math.floor(player.energy), maxEnergy: CFG.player.maxEnergy,
      ultimate: Math.floor(this.combat.ultimate),
      combo: this.combo, buffs: this.buffs(),
      weapon: weapons.active, owned: weapons.owned, score: this.score, knowledge: this.knowledge,
      assist: 1 - this.assistCooldown / CFG.assist.cooldownMs,
      dash: 1 - player.dashCooldown / CFG.player.dashCooldown,
      progress: Math.min(1, player.x / level.arenaX),
      checkpoints: this.reached, totalCheckpoints: level.checkpoints.length,
      boss: boss ? { name: boss.def.name, hp: Math.ceil(boss.hp), max: boss.def.hp, phase: boss.phase + 1 } : null,
    });
  }
}
