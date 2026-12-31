"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Credits from "@/components/game/platformer/credits";
import { playerName } from "@/game/platformer/systems/settings";
import SettingsPanel from "@/components/game/platformer/settings-panel";
import { BOSSES } from "@/game/platformer/data/bosses";
import { KNOWLEDGE, SPEAKERS } from "@/game/platformer/data/dialogues";
import { LEVELS } from "@/game/platformer/data/levels";
import { WEAPONS } from "@/game/platformer/data/weapons";
import { isUnlocked, ownedWeapons, type Progress } from "@/game/platformer/systems/progression";
import { DEFAULT_NAME, NAME_LIMIT, type Settings } from "@/game/platformer/systems/settings";
import type { LevelId, WeaponId } from "@/game/platformer/types";

type Props = {
  progress: Progress;
  settings: Settings;
  onSettings: (settings: Settings) => void;
  onStart: (level: LevelId, checkpoint: number) => void;
  onReset: () => void;
  onWeapon: (weapon: WeaponId) => void;
};

export default function LevelSelect({ progress, settings, onSettings, onStart, onReset, onWeapon }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [credits, setCredits] = useState(false);
  const next = progress.checkpoint?.level
    ?? LEVELS.find((level) => !progress.completed.includes(level.id))?.id
    ?? progress.lastLevel
    ?? LEVELS[0].id;
  const started = progress.lastLevel !== null || progress.completed.length > 0;
  const total = LEVELS.reduce((sum, level) => sum + (progress.highScores[level.id] ?? 0), 0);

  return (
    <div className="space-y-6">
      <label className="block max-w-sm">
        <span className="text-sm font-bold">Nama pemain</span>
        <input
          type="text"
          value={settings.name}
          maxLength={NAME_LIMIT}
          placeholder={DEFAULT_NAME}
          autoComplete="off"
          onChange={(event) => onSettings({ ...settings, name: event.target.value })}
          className="mt-1 min-h-12 w-full rounded-xl border border-white/20 bg-slate-900 px-4 text-base font-bold text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
        />
        <span className="mt-1 block text-xs text-slate-400">Kosongkan untuk memakai nama {DEFAULT_NAME}.</span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => onStart(next, progress.checkpoint?.level === next ? progress.checkpoint.index : 0)} className="min-h-12 rounded-xl bg-emerald-500 px-6 font-black text-slate-950 hover:bg-emerald-400">
          {started ? "Lanjutkan permainan" : "Mulai permainan"}
        </button>
        <p className="text-sm text-slate-400">
          Level selesai {progress.completed.length}/{LEVELS.length} · Total skor terbaik {total} · Kuman diatasi {progress.germs}
        </p>
      </div>

      {progress.completed.includes("core") && (
        <button type="button" onClick={() => setCredits(true)} className="min-h-11 rounded-xl border border-amber-400 px-5 font-bold text-amber-300">Lihat kredit tamat</button>
      )}
      {credits && <Credits name={playerName(settings.name)} onClose={() => setCredits(false)} />}

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LEVELS.map((level) => {
          const open = isUnlocked(progress, level.id);
          const done = progress.completed.includes(level.id);
          const boss = BOSSES[level.boss];
          return (
            <li key={level.id} className={`flex flex-col rounded-2xl border p-4 ${open ? "border-emerald-400/40 bg-white/[0.05]" : "border-white/10 bg-white/[0.02]"}`}>
              <p className="text-xs font-black tracking-widest text-emerald-300">LEVEL {level.order}{done ? " · SELESAI" : ""}</p>
              <h2 className="mt-1 text-lg font-black">{level.name}</h2>
              <p className="text-sm text-slate-400">{level.subtitle}</p>
              <img src={SPEAKERS[level.boss].portrait} alt={open ? `Bos ${boss.name}` : "Bos belum diketahui"} className={`mx-auto my-3 size-24 ${open ? "" : "brightness-0 opacity-50"}`} />
              <p className="text-center text-sm font-bold">{open ? `${boss.name} — ${boss.title}` : "???"}</p>
              <p className="mt-1 text-center text-xs text-slate-400">Skor terbaik: {progress.highScores[level.id] ?? 0}</p>
              <button type="button" disabled={!open} onClick={() => onStart(level.id, 0)} className="mt-3 min-h-11 rounded-xl border border-white/20 font-bold enabled:hover:bg-white/10 disabled:opacity-40">
                {open ? "Mainkan" : "Terkunci"}
              </button>
            </li>
          );
        })}
      </ol>

      <section aria-label="Pengaturan" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <h2 className="mb-3 font-black">Suara dan kontrol</h2>
        <SettingsPanel settings={settings} onChange={onSettings} />
      </section>

      <section aria-label="Persenjataan" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <h2 className="font-black">Persenjataan</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {ownedWeapons(progress).map((id) => (
            <li key={id}>
              <button type="button" disabled={id === "sword"} aria-pressed={progress.weapon === id} onClick={() => onWeapon(id)} className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left ${progress.weapon === id ? "border-emerald-400" : "border-white/10"}`}>
                <img src={WEAPONS[id].icon} alt="" className="size-10" />
                <span>
                  <span className="block text-sm font-bold">{WEAPONS[id].name}</span>
                  <span className="block text-xs text-slate-400">{WEAPONS[id].description}</span>
                  <span className="block text-xs text-amber-300">Overdrive: {WEAPONS[id].ultimate}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Catatan pengetahuan" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <h2 className="font-black">Catatan pengetahuan {progress.knowledge.length}/{Object.keys(KNOWLEDGE).length}</h2>
        {progress.knowledge.length === 0 && <p className="mt-2 text-sm text-slate-400">Temukan token buku di dalam level.</p>}
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          {progress.knowledge.map((id) => (
            <div key={id}>
              <dt className="text-sm font-bold text-amber-300">{KNOWLEDGE[id].title}</dt>
              <dd className="text-sm text-slate-300">{KNOWLEDGE[id].text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="text-sm">
        {confirming ? (
          <div role="alert" className="flex flex-wrap items-center gap-3">
            <span>Hapus semua progres platformer?</span>
            <button type="button" onClick={() => { onReset(); setConfirming(false); }} className="min-h-10 rounded-lg bg-red-500 px-4 font-bold text-slate-950">Ya, hapus</button>
            <button type="button" onClick={() => setConfirming(false)} className="min-h-10 rounded-lg border border-white/20 px-4 font-bold">Batal</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="min-h-10 font-bold text-slate-400 underline">Reset progres</button>
        )}
      </div>
    </div>
  );
}
