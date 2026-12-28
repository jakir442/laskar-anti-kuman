import type { LevelDefinition, LevelId, PlatformData } from "../types";

const G = 480;
const ground = (x: number, w: number): PlatformData => ({ x, y: G, w, kind: "ground" });
const ledge = (x: number, y: number, w = 160): PlatformData => ({ x, y, w, kind: "ledge" });
const arena = (x: number): PlatformData[] => [ground(x, 960), ledge(x + 96, 384, 128), ledge(x + 736, 384, 128)];

export const LEVELS: LevelDefinition[] = [
  {
    id: "ventilation", order: 1, name: "Ventilation Outpost", subtitle: "Rumah, jendela, dan aliran udara",
    boss: "aerovex", theme: "home", arenaX: 3840, checkpointX: 2080,
    platforms: [
      ground(0, 832), ground(928, 640), ground(1664, 768), ground(2528, 512), ground(3136, 704),
      ledge(416, 384), ledge(640, 304, 128), ledge(1088, 384), ledge(1344, 304), ledge(1824, 384, 192),
      ledge(2416, 368, 128), ledge(2752, 384), ledge(3040, 304), ledge(3328, 384, 192),
      { x: 2176, y: 288, w: 32, h: 96, kind: "wall" }, ledge(2240, 224, 128),
      ...arena(3840),
    ],
    movers: [],
    enemies: [
      { x: 600, y: 440, kind: "small", range: 120 }, { x: 1150, y: 440, kind: "small", range: 150 },
      { x: 1400, y: 250, kind: "spiky", range: 90 }, { x: 1950, y: 440, kind: "fast", range: 150 },
      { x: 2820, y: 440, kind: "armored", range: 100 }, { x: 3200, y: 280, kind: "spiky", range: 100 },
      { x: 3500, y: 440, kind: "fast", range: 180 },
    ],
    hazards: [{ x: 1700, w: 96 }],
    pickups: [
      { x: 480, y: 340, kind: "knowledge", info: "ventilasi" }, { x: 700, y: 264, kind: "energy" },
      { x: 1420, y: 264, kind: "health" }, { x: 2300, y: 184, kind: "knowledge", info: "batuk" },
      { x: 2860, y: 344, kind: "shield" }, { x: 3420, y: 344, kind: "health" }, { x: 3650, y: 440, kind: "energy" },
    ],
    triggers: [
      { x: 80, dialogue: "l1-intro", jakir: true }, { x: 340, dialogue: "l1-sword", jakir: true },
      { x: 1600, dialogue: "l1-hazard", jakir: true }, { x: 2130, dialogue: "l1-wall", jakir: false },
      { x: 3720, dialogue: "l1-preboss", jakir: true },
    ],
    props: [
      { x: 220, y: 436, key: "open-window" }, { x: 1000, y: 436, key: "open-window" },
      { x: 1760, y: 448, key: "ventilation-fan" }, { x: 2640, y: 436, key: "open-window" }, { x: 3260, y: 448, key: "info-marker" },
    ],
  },
  {
    id: "district", order: 2, name: "Crowded District", subtitle: "Halte, koridor, dan ruang tunggu",
    boss: "crowdex", theme: "district", arenaX: 4160, checkpointX: 2240,
    platforms: [
      ground(0, 640), ground(1120, 448), ground(1984, 576), ground(2976, 448), ground(3712, 448),
      ledge(416, 384, 128), ledge(1280, 368), ledge(1504, 288, 128), ledge(2208, 376, 192),
      ledge(2464, 296), ledge(3104, 368), ledge(3840, 384), ledge(4000, 304, 128),
      { x: 2112, y: 280, w: 32, h: 96, kind: "wall" },
      ...arena(4160),
    ],
    movers: [
      { x: 720, y: 430, w: 128, range: 240, speed: 90 }, { x: 1660, y: 430, w: 128, range: 180, speed: 100 },
      { x: 2660, y: 420, w: 128, range: 180, speed: 110 }, { x: 3500, y: 420, w: 96, range: 120, speed: 80 },
    ],
    enemies: [
      { x: 360, y: 440, kind: "fast", range: 160 }, { x: 900, y: 300, kind: "spiky", range: 120 },
      { x: 1400, y: 440, kind: "armored", range: 80 }, { x: 2150, y: 440, kind: "small", range: 120 },
      { x: 2400, y: 440, kind: "fast", range: 140 }, { x: 2800, y: 280, kind: "spiky", range: 120 },
      { x: 3200, y: 440, kind: "armored", range: 110 }, { x: 3900, y: 440, kind: "fast", range: 150 },
    ],
    hazards: [{ x: 1200, w: 96 }, { x: 3050, w: 96 }],
    pickups: [
      { x: 480, y: 340, kind: "energy" }, { x: 1570, y: 248, kind: "knowledge", info: "masker" },
      { x: 2300, y: 336, kind: "health" }, { x: 2540, y: 256, kind: "shield" },
      { x: 3170, y: 328, kind: "energy" }, { x: 4060, y: 264, kind: "knowledge", info: "periksa" }, { x: 3780, y: 440, kind: "health" },
    ],
    triggers: [
      { x: 80, dialogue: "l2-intro", jakir: true }, { x: 560, dialogue: "l2-mover", jakir: true },
      { x: 4040, dialogue: "l2-preboss", jakir: true },
    ],
    props: [
      { x: 180, y: 448, key: "healthcare-sign" }, { x: 1180, y: 448, key: "mask-icon" },
      { x: 2080, y: 448, key: "info-marker" }, { x: 3800, y: 448, key: "community-support" },
    ],
  },
  {
    id: "medical", order: 3, name: "Medical Frontier", subtitle: "Fasilitas kesehatan dan dukungan",
    boss: "stigmax", theme: "clinic", arenaX: 4480, checkpointX: 2400,
    platforms: [
      ground(0, 704), ground(800, 512), ground(1440, 320), ground(2304, 640), ground(3040, 416), ground(3968, 512),
      ledge(320, 384, 128), ledge(960, 376), ledge(1184, 296, 128), ledge(1856, 400, 96), ledge(2048, 336, 96),
      ledge(2192, 408, 80), ledge(2624, 376, 192), ledge(3120, 368), ledge(3360, 288, 128),
      ledge(3560, 400, 96), ledge(3816, 368, 96), ledge(4096, 384),
      { x: 1568, y: 224, w: 32, h: 160, kind: "wall" }, ledge(1632, 208, 96),
      ...arena(4480),
    ],
    movers: [{ x: 3660, y: 330, w: 96, range: 100, speed: 90 }],
    enemies: [
      { x: 500, y: 440, kind: "armored", range: 100 }, { x: 1000, y: 440, kind: "fast", range: 150 },
      { x: 1250, y: 230, kind: "spiky", range: 90 }, { x: 1960, y: 250, kind: "spiky", range: 130 },
      { x: 2550, y: 440, kind: "fast", range: 160 }, { x: 2780, y: 440, kind: "armored", range: 80 },
      { x: 3200, y: 440, kind: "small", range: 120 }, { x: 3700, y: 220, kind: "spiky", range: 150 },
      { x: 4200, y: 440, kind: "armored", range: 140 },
    ],
    hazards: [{ x: 1040, w: 96 }, { x: 2460, w: 96 }, { x: 3260, w: 96 }],
    pickups: [
      { x: 380, y: 344, kind: "energy" }, { x: 1680, y: 168, kind: "knowledge", info: "obat" },
      { x: 2100, y: 296, kind: "health" }, { x: 2720, y: 336, kind: "shield" },
      { x: 3420, y: 248, kind: "knowledge", info: "stigma" }, { x: 4030, y: 440, kind: "health" }, { x: 4380, y: 440, kind: "energy" },
    ],
    triggers: [
      { x: 80, dialogue: "l3-intro", jakir: true }, { x: 1500, dialogue: "l3-secret", jakir: false },
      { x: 4360, dialogue: "l3-preboss", jakir: true },
    ],
    props: [
      { x: 200, y: 448, key: "healthcare-sign" }, { x: 860, y: 448, key: "community-support" },
      { x: 2360, y: 448, key: "info-marker" }, { x: 4040, y: 448, key: "community-support" },
    ],
  },
];

export function getLevel(id: LevelId): LevelDefinition {
  const level = LEVELS.find((item) => item.id === id);
  if (!level) throw new Error(`Level tidak dikenal: ${id}`);
  return level;
}
