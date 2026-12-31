import type Phaser from "phaser";

const BASE = "/assets/game/";
const NEW = `${BASE}platformer/`;

export const BOSS_IDS = ["aerovex", "crowdex", "stigmax", "pyroclast", "cryovant", "voltarix", "tremorax", "toximor", "nebulord", "omega"];
export const THEMES = ["home", "district", "clinic", "foundry", "cryo", "power", "mine", "waste", "orbital", "core"];

type Sheet = { key: string; url: string; w: number; h: number; frames: number; rate: number; repeat: number; animate: boolean };
const sheet = (key: string, url: string, frames: number, rate: number, repeat = -1, w = 96, h = 96): Sheet =>
  ({ key, url, frames, rate, repeat, w, h, animate: rate > 0 });

const hero = (name: string, frames: number, rate: number, repeat = -1) =>
  sheet(`hero-${name}`, `${BASE}characters/hero/hero-${name}.png`, frames, rate, repeat);

const SHEETS: Sheet[] = [
  hero("idle", 4, 6), hero("run", 8, 14), hero("jump", 4, 10, 0), hero("fall", 2, 6), hero("shoot", 4, 16, 0),
  hero("dash", 4, 18, 0), hero("hurt", 2, 8, 0), hero("victory", 4, 8), hero("defeat", 4, 6, 0),
  sheet("guardian-slash", `${NEW}guardian-slash.png`, 4, 18, 0, 144, 112),
  sheet("guardian-slash2", `${NEW}guardian-slash2.png`, 4, 18, 0, 144, 112),
  sheet("guardian-thrust", `${NEW}guardian-thrust.png`, 4, 18, 0, 144, 112),
  sheet("guardian-spin", `${NEW}guardian-spin.png`, 4, 20, 0, 144, 112),
  sheet("guardian-smash", `${NEW}guardian-smash.png`, 4, 16, 0, 144, 112),
  sheet("guardian-flurry", `${NEW}guardian-flurry.png`, 4, 16, 0, 144, 112),
  ...["sekar", "badak", "elang", "kancil"].map((id) => sheet(`ally-${id}`, `${NEW}ally-${id}.png`, 4, 8)),
  sheet("guardian-burst", `${NEW}guardian-burst.png`, 4, 18),
  sheet("guardian-runburst", `${NEW}guardian-runburst.png`, 8, 14),
  sheet("guardian-wall", `${NEW}guardian-wall.png`, 1, 0),
  sheet("jakir-idle", `${NEW}jakir-idle.png`, 4, 5),
  sheet("jakir-run", `${NEW}jakir-run.png`, 8, 14),
  sheet("jakir-jump", `${NEW}jakir-jump.png`, 4, 10, 0),
  sheet("jakir-hurt", `${NEW}jakir-hurt.png`, 2, 8, 0),
  sheet("jakir-victory", `${NEW}jakir-victory.png`, 4, 8),
  sheet("jakir-slash", `${NEW}jakir-slash.png`, 4, 14, 0, 144, 112),
  sheet("jakir-ult", `${NEW}jakir-ult.png`, 4, 10, -1, 144, 112),
  ...(["small", "spiky", "armored", "fast"] as const).flatMap((kind) => [
    sheet(`germ-${kind}-move`, `${BASE}characters/germs/germ-${kind}/germ-${kind}-move.png`, 4, 10),
    sheet(`germ-${kind}-attack`, `${BASE}characters/germs/germ-${kind}/germ-${kind}-attack.png`, 4, 10, 0),
    sheet(`germ-${kind}-defeat`, `${BASE}characters/germs/germ-${kind}/germ-${kind}-defeat.png`, 6, 14, 0),
  ]),
  sheet("germ-turret-move", `${NEW}germ-turret-move.png`, 4, 6),
  sheet("germ-drone-move", `${NEW}germ-drone-move.png`, 4, 16),
  ...BOSS_IDS.flatMap((id) => [
    sheet(`boss-${id}-idle`, `${NEW}boss-${id}-idle.png`, 4, 6, -1, 160, 160),
    sheet(`boss-${id}-attack`, `${NEW}boss-${id}-attack.png`, 4, 10, -1, 160, 160),
    sheet(`boss-${id}-hurt`, `${NEW}boss-${id}-hurt.png`, 2, 14, 0, 160, 160),
    sheet(`boss-${id}-defeat`, `${NEW}boss-${id}-defeat.png`, 6, 4, 0, 160, 160),
  ]),
  sheet("shot-blaster", `${BASE}effects/projectile/projectile.png`, 4, 14, -1, 32, 32),
  sheet("shot-aero", `${NEW}shot-aero.png`, 4, 14, -1, 64, 40),
  sheet("impact", `${BASE}effects/impact/impact-small.png`, 6, 20, 0, 48, 48),
  sheet("explosion", `${BASE}effects/impact/impact-large.png`, 6, 16, 0),
  sheet("damage-fx", `${BASE}effects/impact/damage-flash.png`, 4, 16, 0),
  sheet("dash-fx", `${BASE}effects/dash/dash-trail.png`, 4, 18, 0),
  sheet("exit-gate", `${BASE}environments/props/exit-gate.png`, 2, 0, 0, 128, 160),
  sheet("checkpoint-post", `${BASE}environments/props/checkpoint-structure.png`, 2, 0, 0, 96, 128),
  sheet("tiles", `${NEW}tiles.png`, 60, 0, 0, 32, 32),
];

const IMAGES: [string, string][] = [
  ...THEMES.map((theme): [string, string] => [`bg-${theme}`, `${NEW}bg-${theme}.png`]),
  ...["shot-pulse", "shot-enemy", "shot-gust", "shot-orb", "shot-shard", "shot-star", "faller-ice", "faller-rock", "cryo-node", "pickup-ultimate"]
    .map((name): [string, string] => [name, `${NEW}${name}.png`]),
  ...["giant", "spirit", "speed", "magnet", "chest"].map((name): [string, string] => [`pickup-${name}`, `${NEW}item-${name}.png`]),
  ...["sekar", "badak", "elang", "kancil"].map((id): [string, string] => [`pickup-${id}`, `${NEW}ally-${id}-icon.png`]),
  ["pickup-health", `${BASE}items/health.png`],
  ["pickup-energy", `${BASE}items/energy.png`],
  ["pickup-shield", `${BASE}items/shield.png`],
  ["pickup-knowledge", `${BASE}items/knowledge-token.png`],
];

export function preloadAssets(scene: Phaser.Scene): void {
  for (const item of SHEETS) {
    if (!scene.textures.exists(item.key)) scene.load.spritesheet(item.key, item.url, { frameWidth: item.w, frameHeight: item.h });
  }
  for (const [key, url] of IMAGES) if (!scene.textures.exists(key)) scene.load.image(key, url);
}

export function registerAnimations(scene: Phaser.Scene): void {
  for (const item of SHEETS) {
    if (!item.animate || scene.anims.exists(item.key)) continue;
    scene.anims.create({
      key: item.key,
      frames: scene.anims.generateFrameNumbers(item.key, { start: 0, end: item.frames - 1 }),
      frameRate: item.rate,
      repeat: item.repeat,
    });
  }
}
