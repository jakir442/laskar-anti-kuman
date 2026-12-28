import type Phaser from "phaser";

const BASE = "/assets/game/";
const NEW = `${BASE}platformer/`;

type Sheet = { key: string; url: string; w: number; h: number; frames: number; rate: number; repeat: number };
const sheet = (key: string, url: string, frames: number, rate: number, repeat = -1, w = 96, h = 96): Sheet =>
  ({ key, url, frames, rate, repeat, w, h });

const hero = (name: string, frames: number, rate: number, repeat = -1) =>
  sheet(`hero-${name}`, `${BASE}characters/hero/hero-${name}.png`, frames, rate, repeat);

const SHEETS: Sheet[] = [
  hero("idle", 4, 6), hero("run", 8, 14), hero("jump", 4, 10, 0), hero("fall", 2, 6), hero("shoot", 4, 16, 0),
  hero("dash", 4, 18, 0), hero("hurt", 2, 8, 0), hero("victory", 4, 8), hero("defeat", 4, 6, 0),
  sheet("guardian-slash", `${NEW}guardian-slash.png`, 4, 18, 0, 144, 112),
  sheet("guardian-wall", `${NEW}guardian-wall.png`, 1, 1, 0),
  sheet("jakir-idle", `${NEW}jakir-idle.png`, 4, 5),
  sheet("jakir-slash", `${NEW}jakir-slash.png`, 4, 14, 0, 144, 112),
  ...(["small", "spiky", "armored", "fast"] as const).flatMap((kind) => [
    sheet(`germ-${kind}-move`, `${BASE}characters/germs/germ-${kind}/germ-${kind}-move.png`, 4, 10),
    sheet(`germ-${kind}-attack`, `${BASE}characters/germs/germ-${kind}/germ-${kind}-attack.png`, 4, 10, 0),
    sheet(`germ-${kind}-defeat`, `${BASE}characters/germs/germ-${kind}/germ-${kind}-defeat.png`, 6, 14, 0),
  ]),
  ...(["aerovex", "crowdex", "stigmax"] as const).flatMap((id) => [
    sheet(`boss-${id}-idle`, `${NEW}boss-${id}-idle.png`, 4, 6, -1, 160, 160),
    sheet(`boss-${id}-attack`, `${NEW}boss-${id}-attack.png`, 4, 10, -1, 160, 160),
  ]),
  sheet("shot-blaster", `${BASE}effects/projectile/projectile.png`, 4, 14, -1, 32, 32),
  sheet("shot-aero", `${NEW}shot-aero.png`, 4, 14, -1, 64, 40),
  sheet("impact", `${BASE}effects/impact/impact-small.png`, 6, 20, 0, 48, 48),
  sheet("explosion", `${BASE}effects/impact/impact-large.png`, 6, 16, 0),
  sheet("shield-fx", `${BASE}effects/shield/shield-activate.png`, 6, 14, 0),
  sheet("dash-fx", `${BASE}effects/dash/dash-trail.png`, 4, 18, 0),
  sheet("exit-gate", `${BASE}environments/props/exit-gate.png`, 2, 1, 0, 128, 160),
  sheet("checkpoint-post", `${BASE}environments/props/checkpoint-structure.png`, 2, 1, 0, 96, 128),
  sheet("tiles", `${BASE}environments/tilesets/community-tiles.png`, 48, 1, 0, 32, 32),
];

const IMAGES: [string, string][] = [
  ["bg-sky", `${BASE}environments/backgrounds/01-sky.png`],
  ["bg-city", `${BASE}environments/backgrounds/02-city.png`],
  ["bg-district", `${NEW}bg-district.png`],
  ["bg-clinic", `${NEW}bg-clinic.png`],
  ["shot-pulse", `${NEW}shot-pulse.png`],
  ["shot-hope", `${NEW}shot-hope.png`],
  ["shot-enemy", `${NEW}shot-enemy.png`],
  ["shot-gust", `${NEW}shot-gust.png`],
  ["pickup-health", `${BASE}items/health.png`],
  ["pickup-energy", `${BASE}items/energy.png`],
  ["pickup-shield", `${BASE}items/shield.png`],
  ["pickup-knowledge", `${BASE}items/knowledge-token.png`],
  ...["open-window", "ventilation-fan", "info-marker", "healthcare-facility-sign", "mask-icon", "community-support"]
    .map((name): [string, string] => [name === "healthcare-facility-sign" ? "healthcare-sign" : name, `${BASE}environments/props/${name}.png`]),
];

export function preloadAssets(scene: Phaser.Scene): void {
  for (const item of SHEETS) {
    if (!scene.textures.exists(item.key)) scene.load.spritesheet(item.key, item.url, { frameWidth: item.w, frameHeight: item.h });
  }
  for (const [key, url] of IMAGES) if (!scene.textures.exists(key)) scene.load.image(key, url);
}

export function registerAnimations(scene: Phaser.Scene): void {
  for (const item of SHEETS) {
    if (item.frames < 2 || item.key === "tiles" || item.key === "exit-gate" || item.key === "checkpoint-post") continue;
    if (scene.anims.exists(item.key)) continue;
    scene.anims.create({
      key: item.key,
      frames: scene.anims.generateFrameNumbers(item.key, { start: 0, end: item.frames - 1 }),
      frameRate: item.rate,
      repeat: item.repeat,
    });
  }
}
