"use client";

import type { Action, InputManager } from "@/game/platformer/systems/input";

const BUTTON = "pointer-events-auto flex size-14 touch-none select-none items-center justify-center rounded-full border-2 border-white/60 bg-slate-900/70 text-[11px] font-black text-white active:scale-90 active:bg-emerald-600";

export default function TouchControls({ input }: { input: InputManager }) {
  const button = (action: Action, label: string, name: string) => (
    <button
      type="button"
      aria-label={name}
      className={BUTTON}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        input.press(`touch-${event.pointerId}`, action);
      }}
      onPointerUp={(event) => input.release(`touch-${event.pointerId}`)}
      onPointerCancel={(event) => input.release(`touch-${event.pointerId}`)}
      onLostPointerCapture={(event) => input.release(`touch-${event.pointerId}`)}
    >
      {label}
    </button>
  );

  return (
    <div className="pointer-events-none z-20 flex w-full shrink-0 flex-wrap items-end justify-between gap-2 p-2 landscape:absolute landscape:inset-x-0 landscape:bottom-0 [@media(pointer:fine)]:hidden">
      <p className="w-full text-center text-xs text-slate-400 landscape:hidden">Putar HP ke posisi mendatar agar layar lebih besar.</p>
      <div className="flex gap-2">
        {button("left", "◀", "Kiri")}
        {button("right", "▶", "Kanan")}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {button("next", "GANTI", "Ganti senjata")}
        {button("assist", "JAKIR", "Bantuan JAKIR")}
        {button("dash", "DASH", "Dash")}
        {button("sword", "PEDANG", "Tebas pedang")}
        {button("shoot", "TEMBAK", "Tembak")}
        {button("jump", "LOMPAT", "Lompat")}
      </div>
    </div>
  );
}
