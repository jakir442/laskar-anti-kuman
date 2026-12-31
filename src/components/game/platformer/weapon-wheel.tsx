"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect } from "react";
import { WEAPONS } from "@/game/platformer/data/weapons";
import { BLADES } from "@/game/platformer/systems/sword";
import type { WeaponId } from "@/game/platformer/types";

type Props = { owned: WeaponId[]; active: WeaponId; onPick: (id: WeaponId) => void; onClose: () => void };

/** Semua elemen terlihat sekaligus: satu sentuhan untuk berganti. Permainan berhenti selama terbuka. */
export default function WeaponWheel({ owned, active, onPick, onClose }: Props) {
  const list = owned.filter((id): id is Exclude<WeaponId, "sword"> => id !== "sword");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const number = /^Digit[0-9]$/.test(event.code) ? Number(event.code.slice(5) || 0) : null;
      const index = event.code === "Minus" ? 10 : number === null ? null : number === 0 ? 9 : number - 1;
      if (index !== null && list[index]) onPick(list[index]);
      else if (event.code === "Tab" || event.code === "Escape") onClose();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [list, onPick, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Pilih elemen" onClick={onClose} className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-3">
      <div onClick={(event) => event.stopPropagation()} className="max-h-full w-full max-w-2xl overflow-y-auto">
        <p className="mb-2 text-center text-sm font-black">Pilih elemen</p>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {list.map((id, i) => (
            <li key={id}>
              <button type="button" aria-pressed={active === id} onClick={() => onPick(id)} className={`flex h-full w-full flex-col items-center gap-1 rounded-xl border-2 p-2 text-center ${active === id ? "border-emerald-400 bg-emerald-400/20" : "border-white/15 bg-slate-900"}`}>
                <img src={WEAPONS[id].icon} alt="" className="size-10" />
                <span className="text-xs font-black">{WEAPONS[id].short}</span>
                <span className="text-[10px] text-slate-400">{BLADES[id].name}{i < 9 ? ` · ${i + 1}` : ""}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={onClose} className="mx-auto mt-2 block min-h-10 rounded-lg border border-white/20 px-5 text-sm font-bold">Tutup</button>
      </div>
    </div>
  );
}
