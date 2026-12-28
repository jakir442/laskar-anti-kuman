import Phaser from "phaser";

const BASE = "/assets/game/";

type AnimationAsset = {
  key: string;
  path: string;
  frames: number;
  frameRate: number;
  repeat: number;
};

const heroAnimations: AnimationAsset[] = [
  {
    key: "hero-idle",
    path: "characters/hero/hero-idle.png",
    frames: 4,
    frameRate: 6,
    repeat: -1,
  },
  {
    key: "hero-run",
    path: "characters/hero/hero-run.png",
    frames: 8,
    frameRate: 12,
    repeat: -1,
  },
  {
    key: "hero-jump",
    path: "characters/hero/hero-jump.png",
    frames: 4,
    frameRate: 10,
    repeat: 0,
  },
  {
    key: "hero-fall",
    path: "characters/hero/hero-fall.png",
    frames: 2,
    frameRate: 6,
    repeat: -1,
  },
  {
    key: "hero-shoot",
    path: "characters/hero/hero-shoot.png",
    frames: 4,
    frameRate: 14,
    repeat: 0,
  },
  {
    key: "hero-dash",
    path: "characters/hero/hero-dash.png",
    frames: 4,
    frameRate: 16,
    repeat: 0,
  },
  {
    key: "hero-hurt",
    path: "characters/hero/hero-hurt.png",
    frames: 2,
    frameRate: 8,
    repeat: 0,
  },
  {
    key: "hero-victory",
    path: "characters/hero/hero-victory.png",
    frames: 4,
    frameRate: 8,
    repeat: -1,
  },
  {
    key: "hero-defeat",
    path: "characters/hero/hero-defeat.png",
    frames: 4,
    frameRate: 6,
    repeat: 0,
  },
];

const germKinds = ["small", "spiky", "armored", "fast"] as const;

export function preloadPlatformerAssets(scene: Phaser.Scene) {
  for (const animation of heroAnimations) {
    scene.load.spritesheet(animation.key, BASE + animation.path, {
      frameWidth: 96,
      frameHeight: 96,
    });
  }

  for (const kind of germKinds) {
    for (const action of ["idle", "move", "attack", "defeat"] as const) {
      const frames = action === "defeat" ? 6 : 4;

      scene.load.spritesheet(
        `germ-${kind}-${action}`,
        `${BASE}characters/germs/germ-${kind}/germ-${kind}-${action}.png`,
        {
          frameWidth: 96,
          frameHeight: 96,
        },
      );

      // Jumlah frame dicatat untuk konsistensi dengan metadata.
      void frames;
    }
  }

  const images: Array<[string, string]> = [
    ["bg-sky", "environments/backgrounds/01-sky.png"],
    ["bg-city", "environments/backgrounds/02-city.png"],
    ["bg-foreground", "environments/backgrounds/03-foreground.png"],

    ["tileset", "environments/tilesets/community-tiles.png"],

    ["projectile", "effects/projectile/projectile.png"],
    ["projectile-trail", "effects/projectile/trail.png"],
    ["dash-trail", "effects/dash/dash-trail.png"],
    ["damage-flash", "effects/impact/damage-flash.png"],
    ["impact-small", "effects/impact/impact-small.png"],
    ["impact-large", "effects/impact/impact-large.png"],
    ["healing", "effects/healing/healing.png"],
    ["shield-effect", "effects/shield/shield-activate.png"],

    ["health", "items/health.png"],
    ["energy", "items/energy.png"],
    ["shield", "items/shield.png"],
    ["knowledge-token", "items/knowledge-token.png"],
    ["checkpoint", "items/checkpoint.png"],
    ["exit-gate", "environments/props/exit-gate.png"],

    ["open-window", "environments/props/open-window.png"],
    ["community-support", "environments/props/community-support.png"],
    ["healthcare-sign", "environments/props/healthcare-facility-sign.png"],
    ["info-marker", "environments/props/info-marker.png"],
    ["mask-icon", "environments/props/mask-icon.png"],
    ["airflow", "environments/props/airflow.png"],
    ["ventilation-fan", "environments/props/ventilation-fan.png"],

    ["heart-full", "ui/hud/heart-full.png"],
    ["heart-empty", "ui/hud/heart-empty.png"],
    ["score-icon", "ui/hud/score.png"],
    ["jump-icon", "ui/icons/jump.png"],
    ["dash-icon", "ui/icons/dash.png"],
    ["shoot-icon", "ui/icons/shoot.png"],
  ];

  for (const [key, path] of images) {
    scene.load.image(key, BASE + path);
  }
}

export function registerPlatformerAnimations(scene: Phaser.Scene) {
  for (const animation of heroAnimations) {
    if (scene.anims.exists(animation.key)) continue;

    scene.anims.create({
      key: animation.key,
      frames: scene.anims.generateFrameNumbers(animation.key, {
        start: 0,
        end: animation.frames - 1,
      }),
      frameRate: animation.frameRate,
      repeat: animation.repeat,
    });
  }

  for (const kind of germKinds) {
    const definitions = [
      { action: "idle", frames: 4, rate: 6, repeat: -1 },
      { action: "move", frames: 4, rate: 10, repeat: -1 },
      { action: "attack", frames: 4, rate: 10, repeat: 0 },
      { action: "defeat", frames: 6, rate: 12, repeat: 0 },
    ];

    for (const definition of definitions) {
      const key = `germ-${kind}-${definition.action}`;

      if (scene.anims.exists(key)) continue;

      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(key, {
          start: 0,
          end: definition.frames - 1,
        }),
        frameRate: definition.rate,
        repeat: definition.repeat,
      });
    }
  }
}
