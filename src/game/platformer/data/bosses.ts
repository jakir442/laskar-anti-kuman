import type { BossDefinition, BossId } from "../types";

const boss = (
  id: BossId, name: string, title: string, hp: number, hover: boolean, color: number,
  weakness: BossDefinition["weakness"], reward: BossDefinition["reward"], phases: BossDefinition["phases"],
): Omit<BossDefinition, "ultimate"> => ({ id, name, title, hp, hover, color, weakness, reward, phases });

const RAW: Record<BossId, Omit<BossDefinition, "ultimate">> = {
  aerovex: boss("aerovex", "AEROVEX", "The Stale Air Sentinel", 80, true, 0x38bdf8, "sword", "aero", [
    { below: 1, attacks: ["gust", "volley", "dive"], rest: 1200 },
    { below: 0.5, attacks: ["vacuum", "rain", "gust", "dive"], rest: 900 },
  ]),
  crowdex: boss("crowdex", "CROWDEX", "The Exposure Engine", 100, false, 0x7c3aed, "aero", "pulse", [
    { below: 1, attacks: ["cross", "drones", "slam"], rest: 1200 },
    { below: 0.55, attacks: ["charge", "ring", "cross", "drones"], rest: 900 },
  ]),
  stigmax: boss("stigmax", "STIGMAX", "The Fear Protocol", 120, true, 0xf472b6, "pulse", "shield", [
    { below: 1, attacks: ["orbs", "zones", "illusion"], rest: 1200 },
    { below: 0.5, attacks: ["pillars", "illusion", "orbs", "zones"], rest: 850 },
  ]),
  pyroclast: boss("pyroclast", "PYROCLAST", "Tungku Berjalan", 135, false, 0xf97316, "shield", "inferno", [
    { below: 1, attacks: ["fireballs", "breath", "lava"], rest: 1200 },
    { below: 0.5, attacks: ["lava", "slam", "fireballs", "breath"], rest: 850 },
  ]),
  cryovant: boss("cryovant", "CRYOVANT", "Penjaga Beku", 145, false, 0x93c5fd, "inferno", "cryo", [
    { below: 1, attacks: ["shards", "icicles", "charge"], rest: 1150 },
    { below: 0.5, attacks: ["frost", "icicles", "shards", "charge"], rest: 850 },
  ]),
  voltarix: boss("voltarix", "VOLTARIX", "Raja Sirkuit", 160, true, 0xfde047, "cryo", "thunder", [
    { below: 1, attacks: ["strikes", "grid", "volley"], rest: 1100 },
    { below: 0.5, attacks: ["beam", "grid", "strikes", "ring"], rest: 800 },
  ]),
  tremorax: boss("tremorax", "TREMORAX", "Penggali Purba", 175, false, 0xa16207, "thunder", "titan", [
    { below: 1, attacks: ["burrow", "rocks", "quake"], rest: 1150 },
    { below: 0.5, attacks: ["burrow", "quake", "burrow", "rocks", "charge"], rest: 800 },
  ]),
  toximor: boss("toximor", "TOXIMOR", "Penguasa Limbah", 185, false, 0x84cc16, "titan", "toxic", [
    { below: 1, attacks: ["globs", "fog", "volley"], rest: 1100 },
    { below: 0.5, attacks: ["fog", "globs", "zones", "slam"], rest: 800 },
  ]),
  nebulord: boss("nebulord", "NEBULORD", "Penguasa Orbit", 200, true, 0x818cf8, "toxic", "nebula", [
    { below: 1, attacks: ["meteors", "dive", "shards"], rest: 1100 },
    { below: 0.5, attacks: ["gravity", "meteors", "beam", "dive", "orbs"], rest: 800 },
  ]),
  omega: boss("omega", "OMEGA KUMAN", "Inti Ancaman", 300, true, 0xef4444, "nebula", "omega", [
    { below: 1, attacks: ["gust", "drones", "fireballs", "cross"], rest: 1050 },
    { below: 0.66, attacks: ["strikes", "icicles", "illusion", "meteors", "dive"], rest: 850 },
    { below: 0.33, attacks: ["nova", "lava", "beam", "rocks", "ring", "gravity"], rest: 750 },
  ]),
};

/** Jurus pamungkas khas: gabungan berurutan dari pola boss sendiri. */
const ULTIMATES: Record<BossId, BossDefinition["ultimate"]> = {
  aerovex: { name: "Badai Hampa", attacks: ["vacuum", "rain"] },
  crowdex: { name: "Sesak Total", attacks: ["drones", "cross"] },
  stigmax: { name: "Teror Bayangan", attacks: ["illusion", "pillars"] },
  pyroclast: { name: "Letusan Tungku", attacks: ["lava", "fireballs"] },
  cryovant: { name: "Zaman Es", attacks: ["frost", "icicles", "shards"] },
  voltarix: { name: "Sirkuit Kiamat", attacks: ["grid", "strikes"] },
  tremorax: { name: "Gempa Purba", attacks: ["quake", "rocks", "burrow"] },
  toximor: { name: "Banjir Racun", attacks: ["fog", "globs"] },
  nebulord: { name: "Keruntuhan Orbit", attacks: ["gravity", "meteors", "ring"] },
  omega: { name: "Akhir Segala Napas", attacks: ["nova", "strikes", "meteors"] },
};

export const BOSSES = Object.fromEntries(
  Object.entries(RAW).map(([id, data]) => [id, { ...data, ultimate: ULTIMATES[id as BossId] }]),
) as Record<BossId, BossDefinition>;
