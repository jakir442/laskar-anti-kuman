import type { WeaponId } from "../types";

export type WeaponDefinition = {
  id: WeaponId;
  name: string;
  short: string;
  description: string;
  icon: string;
  cost: number;
  cooldown: number;
  damage: number;
};

const ICON = "/assets/game/platformer/";

export const WEAPONS: Record<WeaponId, WeaponDefinition> = {
  blaster: { id: "blaster", name: "Health Blaster", short: "Blaster", description: "Peluru energi standar. Tanpa biaya energi.", icon: `${ICON}icon-blaster.png`, cost: 0, cooldown: 260, damage: 1 },
  sword: { id: "sword", name: "Energy Sword", short: "Pedang", description: "Tebasan jarak dekat yang kuat. Menghancurkan proyektil.", icon: `${ICON}icon-sword.png`, cost: 0, cooldown: 360, damage: 3 },
  aero: { id: "aero", name: "Aero Burst", short: "Aero", description: "Semburan udara jauh yang menembus musuh.", icon: `${ICON}icon-aero.png`, cost: 3, cooldown: 420, damage: 2 },
  pulse: { id: "pulse", name: "Pulse Wave", short: "Pulse", description: "Gelombang tinggi yang membesar, menembus platform, dan menghapus proyektil.", icon: `${ICON}icon-pulse.png`, cost: 5, cooldown: 650, damage: 3 },
  hope: { id: "hope", name: "Hope Beam", short: "Hope", description: "Sinar kontinu yang panjang. Kuat, tetapi boros energi.", icon: `${ICON}icon-hope.png`, cost: 8, cooldown: 900, damage: 1 },
};

export const WEAPON_ORDER: WeaponId[] = ["blaster", "sword", "aero", "pulse", "hope"];
