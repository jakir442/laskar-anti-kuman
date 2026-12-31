"use client";

/* eslint-disable @next/next/no-img-element */
import ControlIcon, { type IconName } from "@/components/game/platformer/icons";
import { WEAPONS } from "@/game/platformer/data/weapons";
import type { Action, InputManager } from "@/game/platformer/systems/input";
import type { HudState } from "@/game/platformer/types";

type Props = { input: InputManager; state: HudState | null; scale: number };

type ButtonOptions = { size?: number; ready?: number; tone?: string; image?: string };

export default function TouchControls({ input, state, scale }: Props) {
  const button = (action: Action, icon: IconName, name: string, options: ButtonOptions = {}) => {
    const { size = 3.5, ready = 1, tone = "#475569", image } = options;
    const px = `${size * scale}rem`;
    const release = (event: React.PointerEvent) => {
      event.currentTarget.removeAttribute("data-down");
      input.release(`touch-${event.pointerId}`);
    };
    return (
      <button
        type="button"
        aria-label={name}
        data-ready={ready >= 1}
        style={{ width: px, height: px, background: `conic-gradient(${tone} ${Math.max(0, Math.min(1, ready)) * 360}deg, rgba(15,23,42,.75) 0deg)` }}
        className="pointer-events-auto relative flex touch-none select-none items-center justify-center rounded-full border-2 border-white/70 p-[3px] text-white shadow-lg data-[down]:scale-90 data-[down]:border-amber-300 data-[ready=false]:opacity-55"
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.setAttribute("data-down", "");
          input.press(`touch-${event.pointerId}`, action);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <span className="flex size-full items-center justify-center rounded-full bg-slate-900/75">
          {image ? <img src={image} alt="" draggable={false} className="pointer-events-none size-[80%]" /> : <ControlIcon name={icon} />}
        </span>
      </button>
    );
  };

  const weapon = state ? WEAPONS[state.weapon] : null;
  return (
    <div className="pointer-events-none z-20 flex w-full shrink-0 items-end justify-between gap-2 px-[max(.5rem,env(safe-area-inset-left))] pb-[max(.5rem,env(safe-area-inset-bottom))] landscape:absolute landscape:inset-x-0 landscape:bottom-0 [@media(pointer:fine)]:hidden">
      <div className="flex gap-3">
        {button("left", "left", "Kiri", { size: 4.25 })}
        {button("right", "right", "Kanan", { size: 4.25 })}
      </div>
      <div className="flex items-end gap-2">
        {button("dash", "dash", "Dash", { size: 3.2, ready: state?.dash ?? 1 })}
        {button("sword", "sword", "Tebas pedang", { tone: "#10b981" })}
        {button("shoot", "shoot", `Tembak ${weapon?.name ?? ""}`, { tone: "#0ea5e9", image: weapon && weapon.id !== "blaster" ? weapon.icon : undefined })}
        {/* Tombol jarang pakai ditumpuk di tepi kanan agar tidak menutupi arena. */}
        <div className="flex flex-col items-center gap-2">
          {button("wheel", "swap", "Pilih elemen", { size: 2.9, image: weapon?.icon })}
          {button("assist", "ally", "Bantuan JAKIR", { size: 2.7, ready: state?.assist ?? 0, tone: "#ef4444" })}
          {button("ultimate", "ultimate", "Guardian Overdrive", { size: 3, ready: (state?.ultimate ?? 0) / 100, tone: "#f59e0b" })}
          {button("jump", "jump", "Lompat", { size: 4.25 })}
        </div>
      </div>
    </div>
  );
}
