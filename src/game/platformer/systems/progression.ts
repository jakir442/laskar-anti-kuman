import { BOSSES } from "../data/bosses";
import { KNOWLEDGE } from "../data/dialogues";
import { LEVELS } from "../data/levels";
import type { LevelId, LevelResult, WeaponId } from "../types";

const STORAGE_KEY = "laskar-anti-kuman:platformer:v2";
const OLD_KEY = "laskar-anti-kuman:platformer:v1";

export type Progress = {
  version: 2;
  completed: LevelId[];
  highScores: Partial<Record<LevelId, number>>;
  knowledge: string[];
  checkpoint: { level: LevelId; index: number } | null;
  lastLevel: LevelId | null;
  weapon: WeaponId;
  germs: number;
};

export const emptyProgress = (): Progress => ({
  version: 2, completed: [], highScores: {}, knowledge: [], checkpoint: null, lastLevel: null, weapon: "blaster", germs: 0,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;

export function ownedWeapons(progress: Progress): WeaponId[] {
  const rewards = LEVELS.filter((level) => progress.completed.includes(level.id)).map((level) => BOSSES[level.boss].reward);
  return ["blaster", "sword", ...rewards];
}

export function isUnlocked(progress: Progress, id: LevelId): boolean {
  const index = LEVELS.findIndex((level) => level.id === id);
  return index === 0 || (index > 0 && progress.completed.includes(LEVELS[index - 1].id));
}

/** Data dari penyimpanan tidak dipercaya: setiap kolom divalidasi ulang. */
export function sanitizeProgress(raw: unknown): Progress {
  const progress = emptyProgress();
  if (!isRecord(raw)) return progress;
  const stored: unknown[] = Array.isArray(raw.completed) ? raw.completed : [];
  for (const level of LEVELS) {
    if (!stored.includes(level.id)) break;
    progress.completed.push(level.id);
  }
  const scores = isRecord(raw.highScores) ? raw.highScores : {};
  for (const level of LEVELS) {
    if (count(scores[level.id]) > 0) progress.highScores[level.id] = count(scores[level.id]);
  }
  if (Array.isArray(raw.knowledge)) {
    const items: unknown[] = raw.knowledge;
    progress.knowledge = Object.keys(KNOWLEDGE).filter((key) => items.includes(key));
  }
  const unlocked = (value: unknown) => LEVELS.find((level) => level.id === value && isUnlocked(progress, level.id));
  const saved = isRecord(raw.checkpoint) ? raw.checkpoint : null;
  const level = unlocked(saved?.level);
  if (saved && level && count(saved.index) >= 1 && count(saved.index) <= level.checkpoints.length) {
    progress.checkpoint = { level: level.id, index: count(saved.index) };
  }
  progress.lastLevel = unlocked(raw.lastLevel)?.id ?? null;
  progress.weapon = ownedWeapons(progress).find((id) => id === raw.weapon && id !== "sword") ?? "blaster";
  progress.germs = count(raw.germs);
  return progress;
}

export function loadProgress(): Progress {
  if (typeof window === "undefined") return emptyProgress();
  try {
    // Progres versi 1 (tiga level) tetap dibawa.
    const text = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(OLD_KEY);
    return sanitizeProgress(text ? JSON.parse(text) : null);
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: Progress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Penyimpanan diblokir: permainan tetap jalan.
  }
}

export function applyResult(progress: Progress, result: LevelResult): Progress {
  const completed = result.won && !progress.completed.includes(result.level)
    ? [...progress.completed, result.level]
    : progress.completed;
  return {
    ...progress,
    completed,
    germs: progress.germs + result.germs,
    checkpoint: !result.won && result.checkpoint > 0 ? { level: result.level, index: result.checkpoint } : null,
    highScores: { ...progress.highScores, [result.level]: Math.max(progress.highScores[result.level] ?? 0, result.score) },
  };
}
