export const PLATFORMER_CONFIG = {
  width: 960,
  height: 540,

  worldWidth: 3200,
  groundY: 470,
  groundHeight: 70,

  player: {
    width: 58,
    height: 70,
    speed: 270,
    jumpVelocity: -610,
    dashSpeed: 650,
    dashDuration: 160,
    dashCooldown: 850,
    maxHealth: 3,
    invulnerabilityMs: 1200,
  },

  projectile: {
    speed: 650,
    cooldown: 320,
    damage: 1,
  },

  enemy: {
    health: 2,
    speed: 75,
    contactDamage: 1,
  },

  level: {
    checkpointX: 1580,
    exitX: 3030,
  },

  colors: {
    ink: 0x172033,
    mint: 0x10b981,
    sky: 0x0ea5e9,
    yellow: 0xf59e0b,
    red: 0xef4444,
    white: 0xffffff,
    ground: 0x334155,
    groundTop: 0x10b981,
  },
} as const;

export type PlatformerInput = {
  left: boolean;
  right: boolean;
  jump: boolean;
  shoot: boolean;
  dash: boolean;
};
