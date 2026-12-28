// Contoh pemakaian aset Laskar Anti Kuman dengan Phaser 3.90.
// Salin isi folder aset ke public/assets/game/ pada proyek Next.js.
// File ini dibuat dari metadata/asset-manifest.json, jadi nama dan ukurannya cocok.
import Phaser from "phaser";

export const BASE = "/assets/game/";

// [key, path, frameWidth, frameHeight, animKey, frames, frameRate, repeat]
type SheetDef = [string, string, number, number, string | null, number, number, number];
export const SHEETS: SheetDef[] = [
  ["hero-idle", "characters/hero/hero-idle.png", 96, 96, "hero-idle", 4, 6, -1],
  ["hero-run", "characters/hero/hero-run.png", 96, 96, "hero-run", 8, 12, -1],
  ["hero-jump", "characters/hero/hero-jump.png", 96, 96, "hero-jump", 4, 10, 0],
  ["hero-fall", "characters/hero/hero-fall.png", 96, 96, "hero-fall", 2, 6, -1],
  ["hero-shoot", "characters/hero/hero-shoot.png", 96, 96, "hero-shoot", 4, 14, 0],
  ["hero-dash", "characters/hero/hero-dash.png", 96, 96, "hero-dash", 4, 16, 0],
  ["hero-hurt", "characters/hero/hero-hurt.png", 96, 96, "hero-hurt", 2, 8, 0],
  ["hero-victory", "characters/hero/hero-victory.png", 96, 96, "hero-victory", 4, 8, -1],
  ["hero-defeat", "characters/hero/hero-defeat.png", 96, 96, "hero-defeat", 4, 6, 0],
  ["germ-small-idle", "characters/germs/germ-small/germ-small-idle.png", 96, 96, "germ-small-idle", 4, 6, -1],
  ["germ-small-move", "characters/germs/germ-small/germ-small-move.png", 96, 96, "germ-small-move", 4, 10, -1],
  ["germ-small-attack", "characters/germs/germ-small/germ-small-attack.png", 96, 96, "germ-small-attack", 4, 10, 0],
  ["germ-small-defeat", "characters/germs/germ-small/germ-small-defeat.png", 96, 96, "germ-small-defeat", 6, 12, 0],
  ["germ-spiky-idle", "characters/germs/germ-spiky/germ-spiky-idle.png", 96, 96, "germ-spiky-idle", 4, 6, -1],
  ["germ-spiky-move", "characters/germs/germ-spiky/germ-spiky-move.png", 96, 96, "germ-spiky-move", 4, 10, -1],
  ["germ-spiky-attack", "characters/germs/germ-spiky/germ-spiky-attack.png", 96, 96, "germ-spiky-attack", 4, 10, 0],
  ["germ-spiky-defeat", "characters/germs/germ-spiky/germ-spiky-defeat.png", 96, 96, "germ-spiky-defeat", 6, 12, 0],
  ["germ-armored-idle", "characters/germs/germ-armored/germ-armored-idle.png", 96, 96, "germ-armored-idle", 4, 6, -1],
  ["germ-armored-move", "characters/germs/germ-armored/germ-armored-move.png", 96, 96, "germ-armored-move", 4, 10, -1],
  ["germ-armored-attack", "characters/germs/germ-armored/germ-armored-attack.png", 96, 96, "germ-armored-attack", 4, 10, 0],
  ["germ-armored-defeat", "characters/germs/germ-armored/germ-armored-defeat.png", 96, 96, "germ-armored-defeat", 6, 12, 0],
  ["germ-fast-idle", "characters/germs/germ-fast/germ-fast-idle.png", 96, 96, "germ-fast-idle", 4, 6, -1],
  ["germ-fast-move", "characters/germs/germ-fast/germ-fast-move.png", 96, 96, "germ-fast-move", 4, 10, -1],
  ["germ-fast-attack", "characters/germs/germ-fast/germ-fast-attack.png", 96, 96, "germ-fast-attack", 4, 10, 0],
  ["germ-fast-defeat", "characters/germs/germ-fast/germ-fast-defeat.png", 96, 96, "germ-fast-defeat", 6, 12, 0],
  ["projectile", "effects/projectile/projectile.png", 32, 32, "projectile", 4, 12, -1],
  ["trail", "effects/projectile/trail.png", 64, 32, "trail", 4, 12, -1],
  ["impact-small", "effects/impact/impact-small.png", 48, 48, "impact-small", 6, 18, 0],
  ["impact-large", "effects/impact/impact-large.png", 96, 96, "impact-large", 6, 18, 0],
  ["dash-trail", "effects/dash/dash-trail.png", 96, 96, "dash-trail", 4, 16, 0],
  ["damage-flash", "effects/impact/damage-flash.png", 96, 96, "damage-flash", 4, 16, 0],
  ["shield-activate", "effects/shield/shield-activate.png", 96, 96, "shield-activate", 6, 14, 0],
  ["healing", "effects/healing/healing.png", 64, 64, "healing", 6, 12, 0],
  ["defeat-particles", "effects/defeat/defeat-particles.png", 96, 96, "defeat-particles", 6, 14, 0],
  ["victory-sparkle", "effects/defeat/victory-sparkle.png", 96, 96, "victory-sparkle", 6, 10, -1],
  ["item-health-float", "items/health-float.png", 64, 64, "item-health-float", 4, 6, -1],
  ["item-shield-float", "items/shield-float.png", 64, 64, "item-shield-float", 4, 6, -1],
  ["item-energy-float", "items/energy-float.png", 64, 64, "item-energy-float", 4, 6, -1],
  ["item-knowledge-token-float", "items/knowledge-token-float.png", 64, 64, "item-knowledge-token-float", 4, 6, -1],
  ["item-checkpoint-float", "items/checkpoint-float.png", 64, 64, "item-checkpoint-float", 4, 6, -1],
  ["checkpoint-structure", "environments/props/checkpoint-structure.png", 96, 128, null, 2, 0, -1],
  ["exit-gate", "environments/props/exit-gate.png", 128, 160, null, 2, 0, -1],
  ["vent-fan", "environments/props/ventilation-fan-spin.png", 64, 64, "vent-fan", 4, 12, -1],
  ["airflow", "environments/props/airflow.png", 96, 64, "airflow", 4, 8, -1],
];

export const IMAGES: [string, string][] = [
  ["item-health", "items/health.png"],
  ["item-shield", "items/shield.png"],
  ["item-energy", "items/energy.png"],
  ["item-knowledge-token", "items/knowledge-token.png"],
  ["item-checkpoint", "items/checkpoint.png"],
  ["tiles", "environments/tilesets/community-tiles.png"],
  ["bg-sky", "environments/backgrounds/01-sky.png"],
  ["bg-city", "environments/backgrounds/02-city.png"],
  ["bg-front", "environments/backgrounds/03-foreground.png"],
  ["prop-open-window", "environments/props/open-window.png"],
  ["prop-ventilation-fan", "environments/props/ventilation-fan.png"],
  ["prop-tissue-reminder", "environments/props/tissue-reminder.png"],
  ["prop-mask-icon", "environments/props/mask-icon.png"],
  ["prop-healthcare-facility-sign", "environments/props/healthcare-facility-sign.png"],
  ["prop-community-support", "environments/props/community-support.png"],
  ["prop-info-marker", "environments/props/info-marker.png"],
  ["cloud-1", "environments/props/cloud-1.png"],
  ["cloud-2", "environments/props/cloud-2.png"],
  ["cloud-3", "environments/props/cloud-3.png"],
  ["building-1", "environments/props/building-1.png"],
  ["building-2", "environments/props/building-2.png"],
  ["building-3", "environments/props/building-3.png"],
  ["ui-heart-full", "ui/hud/heart-full.png"],
  ["ui-heart-empty", "ui/hud/heart-empty.png"],
  ["ui-shield", "ui/hud/shield.png"],
  ["ui-score", "ui/hud/score.png"],
  ["ui-timer", "ui/hud/timer.png"],
  ["ui-checkpoint", "ui/hud/checkpoint.png"],
  ["ui-mission-marker", "ui/hud/mission-marker.png"],
  ["ui-victory-emblem", "ui/hud/victory-emblem.png"],
  ["ui-defeat-emblem", "ui/hud/defeat-emblem.png"],
  ["ui-arrow-right", "ui/icons/arrow-right.png"],
  ["ui-arrow-down", "ui/icons/arrow-down.png"],
  ["ui-arrow-left", "ui/icons/arrow-left.png"],
  ["ui-arrow-up", "ui/icons/arrow-up.png"],
  ["ui-jump", "ui/icons/jump.png"],
  ["ui-shoot", "ui/icons/shoot.png"],
  ["ui-dash", "ui/icons/dash.png"],
  ["ui-energy-frame", "ui/hud/energy-frame.png"],
  ["ui-energy-fill", "ui/hud/energy-fill.png"],
  ["button-normal", "ui/buttons/button-normal.png"],
  ["button-hover", "ui/buttons/button-hover.png"],
  ["button-pressed", "ui/buttons/button-pressed.png"],
  ["button-disabled", "ui/buttons/button-disabled.png"],
];

export function preloadAssets(scene: Phaser.Scene): void {
  scene.load.setPath(BASE);
  for (const [key, path, frameWidth, frameHeight] of SHEETS) {
    scene.load.spritesheet(key, path, { frameWidth, frameHeight });
  }
  for (const [key, path] of IMAGES) scene.load.image(key, path);
  scene.load.tilemapTiledJSON("level-example", "environments/tilesets/level-example.json");
  scene.load.setPath("");
}

export function registerAnimations(scene: Phaser.Scene): void {
  for (const [texture, , , , key, frames, frameRate, repeat] of SHEETS) {
    if (!key || scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(texture, { start: 0, end: frames - 1 }),
      frameRate,
      repeat,
    });
  }
}

export class ExampleScene extends Phaser.Scene {
  private parallax: { sprite: Phaser.GameObjects.TileSprite; factor: number }[] = [];

  constructor() {
    super("example");
  }

  preload(): void {
    preloadAssets(this);
  }

  create(): void {
    registerAnimations(this);
    this.parallax = [];
    const { width, height } = this.scale;
    const layers: [string, number, number][] = [
      ["bg-sky", 0.1, -30],
      ["bg-city", 0.4, -20],
      ["bg-front", 1.15, 20],
    ];
    for (const [key, factor, depth] of layers) {
      const sprite = this.add.tileSprite(0, 0, width, height, key).setOrigin(0).setScrollFactor(0).setDepth(depth);
      this.parallax.push({ sprite, factor });
    }

    const map = this.make.tilemap({ key: "level-example" });
    const tiles = map.addTilesetImage("community-tiles", "tiles")!;
    map.createLayer("decoration", tiles)!.setDepth(-1);
    const ground = map.createLayer("ground", tiles)!;
    ground.setCollisionByProperty({ solid: true });
    // Platform satu arah: hanya menahan dari atas.
    ground.forEachTile((tile) => {
      if (tile.properties.oneway) tile.setCollision(false, false, true, false);
    });

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    const hero = this.physics.add.sprite(120, 300, "hero-idle");
    (hero.body as Phaser.Physics.Arcade.Body).setSize(28, 72).setOffset(34, 19).setGravityY(900);
    hero.setCollideWorldBounds(true).play("hero-idle");

    const germ = this.physics.add.sprite(600, 320, "germ-small-idle");
    (germ.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setCircle(20, 28, 30);
    germ.play("germ-small-move");

    const health = this.physics.add.staticSprite(384, 300, "item-health-float");
    health.play("item-health-float");

    this.physics.add.collider(hero, ground);
    this.physics.add.overlap(hero, health, () => {
      this.add.sprite(health.x, health.y, "healing").play("healing").once("animationcomplete", (_a: unknown, _f: unknown, s: Phaser.GameObjects.Sprite) => s.destroy());
      health.destroy();
    });
    this.cameras.main.startFollow(hero, true, 0.1, 0.1);
  }

  update(): void {
    for (const { sprite, factor } of this.parallax) sprite.tilePositionX = this.cameras.main.scrollX * factor;
  }
}
