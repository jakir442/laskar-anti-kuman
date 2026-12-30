import type { WeaponId } from "../types";

export type WeaponDefinition = {
  id: WeaponId;
  name: string;
  short: string;
  description: string;
  icon: string;
  color: number;
  cost: number;
  cooldown: number;
  damage: number;
  ultimate: string;
};

type Row = [WeaponId, string, string, string, number, number, number, number, string];

const ROWS: Row[] = [
  ["blaster", "Health Blaster", "Blaster", "Peluru energi standar tanpa biaya. Tahan untuk menembak terus.", 0x0ea5e9, 0, 240, 1, "Sinar Overdrive"],
  ["sword", "Energy Sword", "Pedang", "Tebasan dekat yang kuat dan menghancurkan proyektil.", 0x10b981, 0, 340, 3, "Sinar Overdrive"],
  ["aero", "Aero Burst", "Aero", "Angin penembus. Setelah lompatan ganda, tekan lompat lagi untuk melayang.", 0x22d3ee, 3, 400, 2, "Tornado Aero"],
  ["pulse", "Pulse Wave", "Pulse", "Gelombang membesar yang menembus dinding dan memecah blok retak.", 0xf59e0b, 5, 620, 3, "Cincin Pulsa"],
  ["shield", "Bio Shield", "Shield", "Perisai 4 detik: menahan peluru dan mengurangi damage.", 0x84cc16, 8, 4600, 1, "Kubah Pelindung"],
  ["inferno", "Inferno Drive", "Inferno", "Bola panas melengkung yang meledak luas dan membakar blok.", 0xf97316, 5, 620, 3, "Letusan Inferno"],
  ["cryo", "Cryo Edge", "Cryo", "Tebasan es yang membekukan musuh. Membentuk pijakan di kristal.", 0x93c5fd, 4, 480, 2, "Badai Kristal"],
  ["thunder", "Thunder Arc", "Thunder", "Petir berantai ke 4 sasaran. Menyalakan sakelar.", 0xfde047, 5, 560, 2, "Sambaran Langit"],
  ["titan", "Titan Breaker", "Titan", "Hantaman berat dan gelombang tanah. Menghancurkan penghalang.", 0xb45309, 7, 900, 7, "Gempa Titan"],
  ["toxic", "Toxic Reaper", "Reaper", "Awan energi yang melemahkan dan memperlambat musuh.", 0xa855f7, 6, 800, 1, "Pusaran Reaper"],
  ["nebula", "Nebula Wings", "Nebula", "Tiga bintang pencari sasaran. Setelah lompatan ganda, tekan lompat lagi untuk terbang.", 0x818cf8, 4, 420, 2, "Hujan Meteor"],
  ["omega", "Omega Core", "Omega", "Mode 8 detik: tembakan tiga arah, terbang, dan pertahanan.", 0xef4444, 14, 9000, 2, "Nova Omega"],
];

export const WEAPONS = Object.fromEntries(
  ROWS.map(([id, name, short, description, color, cost, cooldown, damage, ultimate]): [WeaponId, WeaponDefinition] =>
    [id, { id, name, short, description, color, cost, cooldown, damage, ultimate, icon: `/assets/game/platformer/icon-${id}.png` }]),
) as Record<WeaponId, WeaponDefinition>;

export const WEAPON_ORDER: WeaponId[] = ROWS.map((row) => row[0]);
