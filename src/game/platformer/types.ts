export type LevelId = "ventilation" | "district" | "medical";
export type WeaponId = "blaster" | "sword" | "aero" | "pulse" | "hope";
export type BossId = "aerovex" | "crowdex" | "stigmax";
export type EnemyKind = "small" | "spiky" | "armored" | "fast";
export type SpeakerId = "jakir" | "guardian" | BossId;

export type DialogueLine = { speaker: SpeakerId; text: string };
export type DialogueStyle = "normal" | "boss";

export type BossAttack =
  | "gust" | "volley" | "dive" | "rain" | "slam" | "ring"
  | "zones" | "charge" | "illusion" | "orbs" | "pillars" | "sweep";

export type BossPhase = { below: number; attacks: BossAttack[]; rest: number };

export type BossDefinition = {
  id: BossId;
  name: string;
  title: string;
  hp: number;
  hover: boolean;
  weakness: { weapon: WeaponId; multiplier: number };
  reward: WeaponId;
  phases: BossPhase[];
};

export type PlatformKind = "ground" | "ledge" | "wall";
export type PlatformData = { x: number; y: number; w: number; h?: number; kind: PlatformKind };
export type MoverData = { x: number; y: number; w: number; range: number; speed: number };
export type EnemyData = { x: number; y: number; kind: EnemyKind; range: number };
export type PickupKind = "health" | "energy" | "shield" | "knowledge";
export type PickupData = { x: number; y: number; kind: PickupKind; info?: string };
export type TriggerData = { x: number; dialogue: string; jakir: boolean };

export type LevelDefinition = {
  id: LevelId;
  order: number;
  name: string;
  subtitle: string;
  boss: BossId;
  theme: "home" | "district" | "clinic";
  arenaX: number;
  checkpointX: number;
  platforms: PlatformData[];
  movers: MoverData[];
  enemies: EnemyData[];
  hazards: { x: number; w: number }[];
  pickups: PickupData[];
  triggers: TriggerData[];
  props: { x: number; y: number; key: string; scale?: number }[];
};

export type HudState = {
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  weapon: WeaponId;
  owned: WeaponId[];
  score: number;
  knowledge: number;
  assist: number; // 0..1, 1 = siap
  boss: { name: string; hp: number; max: number; phase: number } | null;
};

export type LevelResult = {
  level: LevelId;
  won: boolean;
  score: number;
  knowledge: number;
  germs: number;
  checkpoint: boolean;
};

export type SceneHost = {
  hud(state: HudState): void;
  dialogue(lines: DialogueLine[], style: DialogueStyle, done: () => void): void;
  toast(message: string): void;
  checkpoint(level: LevelId): void;
  knowledge(id: string): void;
  weapon(id: WeaponId): void;
  pauseRequest(): void;
  end(result: LevelResult): void;
};
