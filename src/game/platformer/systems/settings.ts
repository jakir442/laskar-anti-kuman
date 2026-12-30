export const DEFAULT_NAME = "Guardian";
export const NAME_LIMIT = 16;
/** Nama kosong kembali ke Guardian. */
export const playerName = (name: string) => name.trim() || DEFAULT_NAME;

export type Settings = { name: string; music: number; sfx: number; muted: boolean; buttonSize: number; calm: boolean };

const KEY = "laskar-anti-kuman:platformer:settings";
const DEFAULTS: Settings = { name: "", music: 0.55, sfx: 0.8, muted: false, buttonSize: 1, calm: false };

const range = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

export function loadSettings(): Settings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (typeof raw !== "object" || raw === null) return DEFAULTS;
    const data = raw as Record<string, unknown>;
    return {
      name: typeof data.name === "string" ? data.name.slice(0, NAME_LIMIT) : "",
      music: range(data.music, 0, 1, DEFAULTS.music),
      sfx: range(data.sfx, 0, 1, DEFAULTS.sfx),
      muted: data.muted === true,
      buttonSize: range(data.buttonSize, 0.8, 1.3, 1),
      calm: data.calm === true,
    };
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Diabaikan bila penyimpanan diblokir.
  }
}
