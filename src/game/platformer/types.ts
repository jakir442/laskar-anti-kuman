export type LevelId =
  | "ventilation" | "district" | "medical" | "foundry" | "cryo"
  | "power" | "mine" | "waste" | "orbital" | "core";
export type WeaponId =
  | "blaster" | "sword" | "aero" | "pulse" | "shield" | "inferno"
  | "cryo" | "thunder" | "titan" | "toxic" | "nebula" | "omega";
export type BossId =
  | "aerovex" | "crowdex" | "stigmax" | "pyroclast" | "cryovant"
  | "voltarix" | "tremorax" | "toximor" | "nebulord" | "omega";
export type EnemyKind = "small" | "spiky" | "armored" | "fast" | "turret" | "drone" | "elite";
export type SpeakerId = "jakir" | "guardian" | BossId;

export type DialogueLine = { speaker: SpeakerId; text: string };
export type DialogueStyle = "normal" | "boss";

export type BossAttack =
  | "gust" | "volley" | "dive" | "rain" | "vacuum"
  | "drones" | "cross" | "ring" | "charge" | "slam"
  | "orbs" | "illusion" | "zones" | "pillars"
  | "lava" | "fireballs" | "breath"
  | "icicles" | "shards" | "frost"
  | "strikes" | "grid" | "beam"
  | "burrow" | "rocks" | "quake"
  | "globs" | "fog"
  | "gravity" | "meteors" | "nova";

export type BossPhase = { below: number; attacks: BossAttack[]; rest: number };

export type BossUltimate = { name: string; attacks: BossAttack[] };

export type BossDefinition = {
  id: BossId;
  name: string;
  title: string;
  hp: number;
  hover: boolean;
  color: number;
  weakness: WeaponId;
  reward: WeaponId;
  phases: BossPhase[];
  ultimate: BossUltimate;
};

export type ThemeId =
  | "home" | "district" | "clinic" | "foundry" | "cryo"
  | "power" | "mine" | "waste" | "orbital" | "core";

export type AllyId = "sekar" | "badak" | "elang" | "kancil";
export type PuzzleKind = "order" | "memory" | "lamps" | "riddle";
export type PuzzleData = { x: number; kind: PuzzleKind };
/** Permukaan miring dari (x, y0) ke (x + w, y1). */
export type SlopeData = { x: number; w: number; y0: number; y1: number };
export type Buff = { id: string; label: string; left: number };
export type Surface = "normal" | "climb" | "ice" | "conveyor-left" | "conveyor-right" | "crumble" | "blink";
export type PlatformData = { x: number; y: number; w: number; h?: number; kind: "ground" | "ledge" | "wall"; surface?: Surface; offset?: number };
export type MoverData = { x: number; y: number; w: number; range: number; speed: number };
export type EnemyData = { x: number; y: number; kind: EnemyKind; range: number };
export type PickupKind = "health" | "energy" | "shield" | "knowledge" | "ultimate" | "giant" | "spirit" | "speed" | "magnet" | "chest" | "ally";
export type PickupData = { x: number; y: number; kind: PickupKind; info?: string };
export type JetStyle = "fire" | "electric" | "laser" | "spike" | "gas";
/** Bahaya berkala: peringatan dulu, lalu aktif. */
export type JetData = { x: number; y: number; w: number; h: number; style: JetStyle; period: number; on: number; offset: number };
export type FallerData = { x: number; y: number; style: "ice" | "rock" };
export type RegionData = { x: number; w: number; wind?: number; gravity?: number };
/** Penghalang opsional yang hanya bisa dibuka senjata tertentu. */
export type BlockData = { x: number; y: number; w: number; h: number; needs: WeaponId[] };
export type NodeData = { x: number; y: number };
/** Pengepungan: pintu terkunci sampai semua gelombang kalah. */
export type SiegeData = { x: number; waves: EnemyKind[][] };
export type TriggerData = { x: number; dialogue: string; jakir: boolean };

export type LevelDefinition = {
  id: LevelId;
  order: number;
  name: string;
  subtitle: string;
  boss: BossId;
  theme: ThemeId;
  arenaX: number;
  top: number;
  checkpoints: number[];
  platforms: PlatformData[];
  movers: MoverData[];
  enemies: EnemyData[];
  pickups: PickupData[];
  jets: JetData[];
  fallers: FallerData[];
  regions: RegionData[];
  blocks: BlockData[];
  nodes: NodeData[];
  sieges: SiegeData[];
  puzzles: PuzzleData[];
  slopes: SlopeData[];
  triggers: TriggerData[];
};

export type HudState = {
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  ultimate: number;
  combo: number;
  buffs: Buff[];
  weapon: WeaponId;
  owned: WeaponId[];
  score: number;
  knowledge: number;
  assist: number;
  dash: number;
  progress: number;
  checkpoints: number;
  totalCheckpoints: number;
  boss: { name: string; hp: number; max: number; phase: number } | null;
};

export type LevelResult = {
  level: LevelId;
  won: boolean;
  score: number;
  knowledge: number;
  germs: number;
  checkpoint: number;
  rank: "S" | "A" | "B";
  combo: number;
};

export type SceneHost = {
  hud(state: HudState): void;
  dialogue(lines: DialogueLine[], style: DialogueStyle, done: () => void): void;
  toast(message: string): void;
  checkpoint(level: LevelId, index: number): void;
  knowledge(id: string): void;
  weapon(id: WeaponId): void;
  pauseRequest(): void;
  wheelRequest(): void;
  end(result: LevelResult): void;
};
