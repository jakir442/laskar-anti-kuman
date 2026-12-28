"use client";

/* eslint-disable @next/next/no-img-element */
import type PhaserType from "phaser";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import type { Run } from "@/components/game/platformer-game";
import type { DialogueBoxProps } from "@/components/game/platformer/dialogue-box";
import Hud from "@/components/game/platformer/hud";
import TouchControls from "@/components/game/platformer/touch-controls";
import { PLATFORMER_CONFIG as CFG } from "@/game/platformer/config";
import { BOSSES } from "@/game/platformer/data/bosses";
import { LEVEL_END_NOTE } from "@/game/platformer/data/dialogues";
import { getLevel, LEVELS } from "@/game/platformer/data/levels";
import { WEAPONS } from "@/game/platformer/data/weapons";
import { InputManager } from "@/game/platformer/systems/input";
import { ownedWeapons, type Progress } from "@/game/platformer/systems/progression";
import { WeaponInventory } from "@/game/platformer/systems/weapon-system";
import type { HudState, LevelId, LevelResult, SceneHost } from "@/game/platformer/types";

type Props = {
  run: Run;
  progress: Progress;
  dialogue: ComponentType<DialogueBoxProps>;
  onStart: (level: LevelId, fromCheckpoint: boolean) => void;
  onExit: () => void;
  onProgress: (update: (value: Progress) => Progress) => void;
  onResult: (result: LevelResult) => void;
};

type Talk = Omit<DialogueBoxProps, "onDone"> & { done: () => void; id: number };

const BUTTON = "min-h-11 rounded-xl px-5 font-extrabold transition-colors";

export default function GameStage({ run, progress, dialogue: Dialogue, onStart, onExit, onProgress, onResult }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<PhaserType.Game | null>(null);
  const [input] = useState(() => new InputManager());
  const [weapons] = useState(() => new WeaponInventory(ownedWeapons(progress), progress.weapon));
  const [hud, setHud] = useState<HudState | null>(null);
  const [talk, setTalk] = useState<Talk | null>(null);
  const [toast, setToast] = useState("");
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<LevelResult | null>(null);
  const [failed, setFailed] = useState(false);
  const callbacks = useRef({ onProgress, onResult });

  useEffect(() => {
    callbacks.current = { onProgress, onResult };
  });

  useEffect(() => input.attach(), [input]);

  useEffect(() => {
    input.setEnabled(!talk && !paused && !result);
  }, [input, talk, paused, result]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;
    let cancelled = false;
    let talks = 0;

    const host: SceneHost = {
      hud: setHud,
      toast: setToast,
      dialogue: (lines, variant, done) => {
        input.setEnabled(false);
        talks += 1;
        setTalk({ lines, variant, done, id: talks });
      },
      pauseRequest: () => {
        gameRef.current?.scene.pause("level");
        setPaused(true);
      },
      checkpoint: (level) => callbacks.current.onProgress((value) => ({ ...value, checkpoint: level })),
      knowledge: (id) => callbacks.current.onProgress((value) =>
        value.knowledge.includes(id) ? value : { ...value, knowledge: [...value.knowledge, id] }),
      weapon: (weapon) => callbacks.current.onProgress((value) => ({ ...value, weapon })),
      end: (value) => {
        callbacks.current.onResult(value);
        setResult(value);
      },
    };

    async function start(target: HTMLDivElement) {
      const [{ default: Phaser }, { default: LevelScene }] = await Promise.all([
        import("phaser"),
        import("@/game/platformer/scenes/level-scene"),
      ]);
      if (cancelled) return;
      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: target,
        width: CFG.width,
        height: CFG.height,
        backgroundColor: "#0f172a",
        roundPixels: true,
        input: { keyboard: false },
        audio: { noAudio: true },
        physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      });
      game.scene.add("level", LevelScene, true, {
        level: getLevel(run.level), fromCheckpoint: run.fromCheckpoint, input, weapons, host,
      });
      gameRef.current = game;
    }

    start(parent).catch((error: unknown) => {
      console.error("Gagal memulai Phaser:", error);
      if (!cancelled) setFailed(true);
    });

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      cancelled = true;
      document.body.style.overflow = previousOverflow;
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [run, input, weapons]);

  const pause = useCallback(() => {
    if (talk || result) return;
    gameRef.current?.scene.pause("level");
    setPaused(true);
  }, [talk, result]);

  const resume = useCallback(() => {
    input.clear();
    gameRef.current?.scene.resume("level");
    setPaused(false);
  }, [input]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!paused || event.repeat || (event.code !== "KeyP" && event.code !== "Escape")) return;
      event.preventDefault();
      // Ditunda satu tick agar tombol yang sama tidak langsung menjeda lagi.
      window.setTimeout(resume, 0);
    };
    const onHidden = () => {
      if (document.hidden) pause();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [paused, pause, resume]);

  const closeTalk = useCallback(() => {
    if (!talk) return;
    setTalk(null);
    talk.done();
  }, [talk]);

  const level = getLevel(run.level);
  const nextLevel = LEVELS.find((item) => item.order === level.order + 1);
  const reward = WEAPONS[BOSSES[level.boss].reward];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-white">
      <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size]">
        <div className="relative aspect-video w-[min(100cqw,177.77cqh)] [container-type:inline-size]">
          <div ref={containerRef} className="absolute inset-0 touch-none" aria-label={`Arena ${level.name}`} />
          {hud && <Hud state={hud} onPause={pause} />}
          {toast && (
            <p role="status" className="pointer-events-none absolute inset-x-0 top-[28%] z-10 mx-auto w-fit max-w-[90%] rounded-xl bg-slate-950/85 px-4 py-2 text-center text-xs font-bold sm:text-sm">
              {toast}
            </p>
          )}
          {!hud && <p className="absolute inset-0 flex items-center justify-center text-sm">{failed ? "Game gagal dimuat. Muat ulang halaman." : "Memuat level..."}</p>}
        </div>
      </div>

      <TouchControls input={input} />

      {talk && <Dialogue key={talk.id} lines={talk.lines} variant={talk.variant} onDone={closeTalk} />}

      {paused && (
        <div role="dialog" aria-modal="true" aria-label="Permainan dijeda" className="absolute inset-0 z-40 overflow-y-auto bg-slate-950/90 p-4">
          <div className="mx-auto max-w-lg">
            <h2 className="text-center text-2xl font-black">Permainan dijeda</h2>
            <p className="mt-2 text-center text-xs text-slate-400">A/D bergerak · W/Space lompat · X tembak · C pedang · Shift dash · Q/E ganti senjata · F JAKIR</p>
            <ul className="mt-4 space-y-2">
              {weapons.owned.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    disabled={id === "sword"}
                    onClick={() => {
                      weapons.select(id);
                      onProgress((value) => ({ ...value, weapon: id }));
                      setHud((value) => (value ? { ...value, weapon: id } : value));
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 p-2 text-left ${weapons.active === id ? "border-emerald-400 bg-emerald-400/10" : "border-white/10"}`}
                  >
                    <img src={WEAPONS[id].icon} alt="" className="size-10" />
                    <span className="text-sm">
                      <span className="block font-black">{WEAPONS[id].name}{WEAPONS[id].cost ? ` · energi ${WEAPONS[id].cost}` : ""}</span>
                      <span className="block text-xs text-slate-400">{WEAPONS[id].description}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" autoFocus onClick={resume} className={`${BUTTON} bg-emerald-500 text-slate-950`}>Lanjutkan</button>
              <button type="button" onClick={() => onStart(run.level, false)} className={`${BUTTON} border border-white/20`}>Ulangi level</button>
              <button type="button" onClick={onExit} className={`${BUTTON} border border-white/20`}>Pilih level</button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div role="dialog" aria-modal="true" aria-label="Hasil permainan" className="absolute inset-0 z-40 overflow-y-auto bg-slate-950/90 p-4 text-center">
          <div className="mx-auto max-w-md py-4">
            <h2 className={`text-3xl font-black ${result.won ? "text-emerald-300" : "text-sky-300"}`}>{result.won ? "Misi selesai!" : "Ayo coba lagi!"}</h2>
            <p className="mt-3 font-bold">Skor {result.score} · Kuman {result.germs} · Info {result.knowledge}</p>
            {result.won ? (
              <>
                <img src={reward.icon} alt="" className="mx-auto mt-4 size-16" />
                <p className="mt-2 font-black text-amber-300">Senjata terbuka: {reward.name}</p>
                <p className="text-sm text-slate-300">{reward.description}</p>
                <p className="mt-4 text-sm text-slate-300">{LEVEL_END_NOTE[run.level]}</p>
                {!nextLevel && <p className="mt-2 font-black text-emerald-300">Kamu menamatkan Guardians of Health!</p>}
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Perhatikan tanda peringatan sebelum serangan datang.</p>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {result.won && nextLevel && (
                <button type="button" autoFocus onClick={() => onStart(nextLevel.id, false)} className={`${BUTTON} bg-emerald-500 text-slate-950`}>Level berikutnya</button>
              )}
              {!result.won && result.checkpoint && (
                <button type="button" autoFocus onClick={() => onStart(run.level, true)} className={`${BUTTON} bg-emerald-500 text-slate-950`}>Dari checkpoint</button>
              )}
              <button type="button" onClick={() => onStart(run.level, false)} className={`${BUTTON} border border-white/20`}>Ulangi level</button>
              <button type="button" onClick={onExit} className={`${BUTTON} border border-white/20`}>Pilih level</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
