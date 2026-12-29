"use client";

import type { Settings } from "@/game/platformer/systems/settings";

type Props = { settings: Settings; onChange: (settings: Settings) => void };

export default function SettingsPanel({ settings, onChange }: Props) {
  const slider = (label: string, key: "music" | "sfx" | "buttonSize", min: number, max: number) => (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-32 shrink-0">{label}</span>
      <input type="range" min={min} max={max} step={0.05} value={settings[key]} onChange={(event) => onChange({ ...settings, [key]: Number(event.target.value) })} className="w-full accent-emerald-400" />
    </label>
  );
  const check = (label: string, key: "muted" | "calm") => (
    <label className="flex min-h-9 items-center gap-2 text-sm">
      <input type="checkbox" checked={settings[key]} onChange={(event) => onChange({ ...settings, [key]: event.target.checked })} className="size-4 accent-emerald-400" />
      {label}
    </label>
  );
  return (
    <div className="space-y-2 text-left">
      {slider("Volume musik", "music", 0, 1)}
      {slider("Volume efek", "sfx", 0, 1)}
      {slider("Ukuran tombol", "buttonSize", 0.8, 1.3)}
      <div className="flex flex-wrap gap-4">
        {check("Senyapkan semua", "muted")}
        {check("Kurangi guncangan dan kilatan", "calm")}
      </div>
    </div>
  );
}
