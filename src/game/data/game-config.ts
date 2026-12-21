export type GermKind = {
  key: string;
  radius: number;
  hp: number;
  points: number;
  charge: number;
  speed: [number, number];
};

export const GERM_KINDS: GermKind[] = [
  {
    key: "germ-s",
    radius: 13,
    hp: 1,
    points: 8,
    charge: 6,
    speed: [110, 160],
  },
  {
    key: "germ-m",
    radius: 19,
    hp: 1,
    points: 5,
    charge: 8,
    speed: [75, 125],
  },
  {
    key: "germ-l",
    radius: 27,
    hp: 2,
    points: 15,
    charge: 14,
    speed: [55, 85],
  },
];

export const GAME_SECONDS = 45;
export const MAX_LIVES = 3;
export const PLAYER_SPEED = 270;
export const FIRE_INTERVAL = 240;
export const INVULN_MS = 1200;
export const SHIELD_SECONDS = 5;
export const HUD_HEIGHT = 66;
export const JOY_RADIUS = 62;

export const ULT_MAX = 100;
export const ULT_INVULN_MS = 1500;
export const ULT_STAR_CHARGE = 5;
export const ULT_SHIELD_CHARGE = 5;

export const ULT_BAR = {
  x: 754,
  y: 31,
  w: 120,
  h: 11,
};
