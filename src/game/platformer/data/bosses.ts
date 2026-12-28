import type { BossDefinition, BossId } from "../types";

export const BOSSES: Record<BossId, BossDefinition> = {
  aerovex: {
    id: "aerovex", name: "AEROVEX", title: "The Stale Air Sentinel", hp: 45, hover: true,
    weakness: { weapon: "sword", multiplier: 1.5 }, reward: "aero",
    phases: [
      { below: 1, attacks: ["gust", "volley", "dive"], rest: 1100 },
      { below: 0.5, attacks: ["rain", "gust", "dive", "volley"], rest: 800 },
    ],
  },
  crowdex: {
    id: "crowdex", name: "CROWDEX", title: "The Exposure Engine", hp: 60, hover: false,
    weakness: { weapon: "aero", multiplier: 2 }, reward: "pulse",
    phases: [
      { below: 1, attacks: ["slam", "ring", "zones"], rest: 1100 },
      { below: 0.55, attacks: ["charge", "zones", "slam", "ring"], rest: 800 },
    ],
  },
  stigmax: {
    id: "stigmax", name: "STIGMAX", title: "The Fear Protocol", hp: 75, hover: true,
    weakness: { weapon: "pulse", multiplier: 1.5 }, reward: "hope",
    phases: [
      { below: 1, attacks: ["orbs", "illusion", "pillars"], rest: 1100 },
      { below: 0.66, attacks: ["sweep", "illusion", "orbs", "dive"], rest: 900 },
      { below: 0.33, attacks: ["pillars", "sweep", "illusion", "rain", "orbs"], rest: 700 },
    ],
  },
};
