"use client";

/* eslint-disable @next/next/no-img-element */
import ControlIcon from "@/components/game/platformer/icons";
import { WEAPONS } from "@/game/platformer/data/weapons";
import type { HudState } from "@/game/platformer/types";

export default function Hud({ name, state, onPause }: { name: string; state: HudState; onPause: () => void }) {
  const weapon = WEAPONS[state.weapon];
  const ready = state.ultimate >= 100;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none p-[1em] text-[clamp(8px,1.45cqw,15px)] font-bold text-white">
      <div className="flex items-start justify-between gap-2">
        <div className="rounded-[.8em] bg-slate-950/80 p-[.6em]">
          <p className="mb-[.3em] max-w-[11em] truncate text-emerald-300">{name}</p>
          <div className="flex items-center gap-[.18em]" aria-label={`Nyawa ${state.hp} dari ${state.maxHp}`}>
            {Array.from({ length: state.maxHp }, (_, i) => (
              <span key={i} className={`h-[1em] w-[.75em] rounded-[.18em] ${i >= state.hp ? "bg-slate-700" : state.hp <= 3 ? "bg-red-500" : "bg-emerald-400"}`} />
            ))}
          </div>
          <div className="mt-[.35em] h-[.55em] overflow-hidden rounded-full bg-slate-700" aria-label={`Energi senjata ${state.energy} dari ${state.maxEnergy}`}>
            <div className="h-full bg-sky-500" style={{ width: `${(state.energy / state.maxEnergy) * 100}%` }} />
          </div>
          <div className="mt-[.35em] h-[.55em] overflow-hidden rounded-full bg-slate-700" aria-label={`Overdrive ${state.ultimate} persen`}>
            <div className={`h-full bg-amber-500 ${ready ? "motion-safe:animate-pulse" : ""}`} style={{ width: `${state.ultimate}%` }} />
          </div>
          <div className="mt-[.35em] flex items-center gap-[.5em]">
            <img src={weapon.icon} alt="" className="size-[2.3em]" />
            <span>
              {weapon.name}
              <span className={`block text-[.8em] ${ready ? "text-amber-300" : "text-slate-400"}`}>
                {ready ? "OVERDRIVE SIAP (R)" : weapon.cost ? `Energi ${weapon.cost}` : "Tanpa biaya"}
              </span>
            </span>
          </div>
        </div>

        <div className="min-w-0 max-w-[20em] flex-1 text-center">
          {state.boss ? (
            <div className="rounded-[.8em] bg-slate-950/80 p-[.6em]">
              <p className="text-red-300">{state.boss.name} · Fase {state.boss.phase}</p>
              <div role="progressbar" aria-label={`Kesehatan ${state.boss.name}`} aria-valuenow={state.boss.hp} aria-valuemin={0} aria-valuemax={state.boss.max} className="mt-[.35em] h-[.9em] overflow-hidden rounded-full bg-slate-700">
                <div className="h-full bg-red-500 transition-[width]" style={{ width: `${(state.boss.hp / state.boss.max) * 100}%` }} />
              </div>
            </div>
          ) : (
            <div className="rounded-[.8em] bg-slate-950/70 p-[.5em]">
              <div className="h-[.5em] overflow-hidden rounded-full bg-slate-700" aria-label={`Kemajuan level ${Math.round(state.progress * 100)} persen`}>
                <div className="h-full bg-emerald-400" style={{ width: `${state.progress * 100}%` }} />
              </div>
              <p className="mt-[.25em] text-[.8em] text-slate-300">Checkpoint {state.checkpoints}/{state.totalCheckpoints}</p>
            </div>
          )}
        </div>

        <div className="flex items-start gap-[.5em]">
          <div className="rounded-[.8em] bg-slate-950/80 p-[.6em] text-right">
            <p>SKOR {state.score}</p>
            <p className={state.assist >= 1 ? "text-red-300" : "text-slate-500"}>JAKIR {state.assist >= 1 ? "SIAP (F)" : `${Math.floor(state.assist * 100)}%`}</p>
          </div>
          <button type="button" onClick={onPause} aria-label="Jeda" className="pointer-events-auto flex size-[3.4em] min-h-9 min-w-9 items-center justify-center rounded-[.8em] bg-slate-950/80">
            <ControlIcon name="pause" />
          </button>
        </div>
      </div>
    </div>
  );
}
