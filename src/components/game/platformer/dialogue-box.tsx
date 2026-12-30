"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { SPEAKERS } from "@/game/platformer/data/dialogues";
import type { DialogueLine, DialogueStyle } from "@/game/platformer/types";

export type DialogueBoxProps = { name: string; lines: DialogueLine[]; variant: DialogueStyle; onDone: () => void };

export default function DialogueBox({ name, lines, variant, onDone }: DialogueBoxProps) {
  const [position, setPosition] = useState({ line: 0, chars: 0 });
  const panelRef = useRef<HTMLDivElement>(null);
  const source = lines[position.line];
  // {nama} = nama pemain, {NAMA} = nama pemain dalam huruf besar.
  const line = { ...source, text: source.text.replace(/\{nama\}/g, () => name).replace(/\{NAMA\}/g, () => name.toUpperCase()) };
  const speaker = line.speaker === "guardian" ? { ...SPEAKERS.guardian, name } : SPEAKERS[line.speaker];
  const typing = position.chars < line.text.length;
  const boss = variant === "boss" && line.speaker !== "jakir" && line.speaker !== "guardian";

  useEffect(() => {
    if (!typing) return;
    const timer = window.setTimeout(() => setPosition((value) => ({ ...value, chars: value.chars + 2 })), 28);
    return () => window.clearTimeout(timer);
  }, [typing, position]);

  const advance = useCallback(() => {
    if (typing) setPosition({ line: position.line, chars: line.text.length });
    else if (position.line + 1 < lines.length) setPosition({ line: position.line + 1, chars: 0 });
    else onDone();
  }, [typing, position.line, line.text.length, lines.length, onDone]);

  useEffect(() => {
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== "Enter" && event.code !== "Space" && event.code !== "Escape") return;
      event.preventDefault();
      if (event.repeat) return;
      if (event.code === "Escape") onDone();
      else advance();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, onDone]);

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 flex justify-center p-2 sm:p-4">
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-label={`Dialog ${speaker.name}`}
        onClick={advance}
        className={`w-full max-w-3xl cursor-pointer rounded-2xl border-2 bg-slate-950/95 p-3 text-white shadow-2xl outline-none motion-safe:animate-[dialogue-in_.25s_ease-out] sm:p-4 ${boss ? "border-red-400" : "border-emerald-400"}`}
      >
        {boss && <p className="mb-2 text-center text-xs font-black tracking-[.3em] text-red-300">PERINGATAN: ANCAMAN TERDETEKSI</p>}
        <div className="flex gap-3">
          <img src={speaker.portrait} alt="" className={boss ? "size-24 shrink-0" : "size-16 shrink-0 sm:size-20"} />
          <div className="min-w-0 flex-1">
            <p className={`font-black tracking-wide ${line.speaker === "jakir" ? "text-red-300" : boss ? "text-amber-300" : "text-emerald-300"}`}>
              {speaker.name}
            </p>
            <p aria-hidden="true" className="mt-1 min-h-12 text-sm leading-6 sm:text-base">{line.text.slice(0, position.chars)}</p>
            <p className="sr-only" aria-live="polite">{`${speaker.name}: ${line.text}`}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onDone();
            }}
            className="min-h-10 rounded-lg px-3 font-bold text-slate-400 hover:text-white"
          >
            Lewati
          </button>
          <span className="font-bold text-slate-300">
            {typing ? "● ● ●" : "Lanjut ▶"} <span className="text-slate-500">{position.line + 1}/{lines.length}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
