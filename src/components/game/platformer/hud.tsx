"use client";

/* eslint-disable @next/next/no-img-element */
import { WEAPONS } from "@/game/platformer/data/weapons";
import type { HudState } from "@/game/platformer/types";

export default function Hud({ state, onPause }: { state: HudState; onPause: () => void }) {
  const weapon = WEAPONS[state.weapon];
  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none p-[1.2em] text-[clamp(8px,1.5cqw,15px)] font-bold text-white">
      <div className="flex items-start justify-between gap-2">
        <div className="rounded-[.8em] bg-slate-950/80 p-[.7em]">
          <div className="flex items-center gap-[.2em]" aria-label={`Nyawa ${state.hp} dari ${state.maxHp}`}>
            {Array.from({ length: state.maxHp }, (_, i) => (
              <span key={i} className={`h-[1.1em] w-[.9em] rounded-[.2em] ${i < state.hp ? "bg-emerald-400" : "bg-slate-700"}`} />
            ))}
          </div>
          <div className="mt-[.4em] h-[.6em] w-full overflow-hidden rounded-full bg-slate-700" aria-label={`Energi ${state.energy} dari ${state.maxEnergy}`}>
            <div className="h-full bg-amber-400" style={{ width: `${(state.energy / state.maxEnergy) * 100}%` }} />
          </div>
          <div className="mt-[.4em] flex items-center gap-[.5em]">
            <img src={weapon.icon} alt="" className="size-[2.4em]" />
            <span>
              {weapon.name}
              <span className="block text-[.8em] text-slate-400">{weapon.cost ? `Energi ${weapon.cost}` : "Tanpa biaya"}</span>
            </span>
          </div>
        </div>

        {state.boss && (
          <div className="min-w-0 max-w-[18em] flex-1 rounded-[.8em] bg-slate-950/80 p-[.7em] text-center">
            <p className="text-red-300">{state.boss.name} · Fase {state.boss.phase}</p>
            <div
              role="progressbar"
              aria-label={`Kesehatan ${state.boss.name}`}
              aria-valuenow={state.boss.hp}
              aria-valuemin={0}
              aria-valuemax={state.boss.max}
              className="mt-[.4em] h-[.9em] overflow-hidden rounded-full bg-slate-700"
            >
              <div className="h-full bg-red-500 transition-[width]" style={{ width: `${(state.boss.hp / state.boss.max) * 100}%` }} />
            </div>
          </div>
        )}

        <div className="flex items-start gap-[.5em]">
          <div className="rounded-[.8em] bg-slate-950/80 p-[.7em] text-right">
            <p>SKOR {state.score}</p>
            <p className="text-amber-300">INFO {state.knowledge}</p>
            <p className={state.assist >= 1 ? "text-red-300" : "text-slate-500"}>
              JAKIR {state.assist >= 1 ? "SIAP (F)" : `${Math.floor(state.assist * 100)}%`}
            </p>
          </div>
          <button type="button" onClick={onPause} aria-label="Jeda" className="pointer-events-auto rounded-[.8em] bg-slate-950/80 px-[1em] py-[.7em] text-[1.2em]">
            II
          </button>
        </div>
      </div>
    </div>
  );
}
