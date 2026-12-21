/** Warna game untuk Phaser (angka 0xRRGGBB). Sumber: panduan warna Laskar Anti Kuman v1.0 */
export const GAME_COLORS = {
  // Primary (mint)
  primary: 0x10b981,
  primaryHover: 0x34d399,
  primaryPressed: 0x059669,
  primaryDark: 0x047857,
  primaryDeep: 0x064e3b,
  primaryLight: 0x6ee7b7,
  primarySoft: 0xd1fae5,
  primaryPale: 0xecfdf5,

  // Secondary (biru)
  secondary: 0x0ea5e9,
  secondaryLight: 0x7dd3fc,
  secondaryStrong: 0x0369a1,
  secondaryPale: 0xe0f2fe,

  // Accent (kuning)
  accent: 0xf59e0b,
  accentLight: 0xfcd34d,
  accentPale: 0xfef3c7,

  // Danger (merah, hemat)
  danger: 0xef4444,
  dangerStrong: 0xdc2626,
  dangerLight: 0xf87171,
  dangerPale: 0xfef2f2,

  // Netral
  ink: 0x0f172a,
  inkSoft: 0x1e293b,
  muted: 0x475569,
  subtle: 0x64748b,
  border: 0xe2e8f0,
  background: 0xf8fafc,
  surface: 0xffffff,

  // Dekoratif ilustrasi (bukan token UI)
  skin: 0xf2c6a0,
  wood: 0xe9cfa3,
  woodDark: 0xb98a4e,
} as const;

export const cssColor = (value: number) => `#${value.toString(16).padStart(6, "0")}`;
