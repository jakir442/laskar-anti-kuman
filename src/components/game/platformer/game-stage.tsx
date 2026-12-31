"use client";

/* eslint-disable @next/next/no-img-element */
import type PhaserType from "phaser";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import type { Run } from "@/components/game/platformer-game";
import type { DialogueBoxProps } from "@/components/game/platformer/dialogue-box";
import Hud from "@/components/game/platformer/hud";
import ControlIcon from "@/components/game/platformer/icons";
import Credits from "@/components/game/platformer/credits";
import WeaponWheel from "@/components/game/platformer/weapon-wheel";
import SettingsPanel from "@/components/game/platformer/settings-panel";
import { useFullscreen, useMedia } from "@/components/game/platformer/use-media";
import TouchControls from "@/components/game/platformer/touch-controls";
import { PLATFORMER_CONFIG as CFG } from "@/game/platformer/config";
import { BOSSES } from "@/game/platformer/data/bosses";
import { LEVEL_END_NOTE } from "@/game/platformer/data/dialogues";
import { getLevel, LEVELS } from "@/game/platformer/data/levels";
import { WEAPONS } from "@/game/platformer/data/weapons";
import { audio } from "@/game/platformer/systems/audio";
import { enterImmersive } from "@/game/platformer/systems/display";
import { InputManager } from "@/game/platformer/systems/input";
import { playerName, type Settings } from "@/game/platformer/systems/settings";
import { ownedWeapons, type Progress } from "@/game/platformer/systems/progression";
import { WeaponInventory } from "@/game/platformer/systems/weapon-system";
import type { HudState, LevelId, LevelResult, SceneHost, WeaponId } from "@/game/platformer/types";

type Props = {
  run: Run;
  progress: Progress;
  dialogue: ComponentType<DialogueBoxProps>;
  settings: Settings;
  onSettings: (settings: Settings) => void;
  onStart: (level: LevelId, checkpoint: number) => void;
  onExit: () => void;
  onProgress: (update: (value: Progress) => Progress) => void;
  onResult: (result: LevelResult) => void;
};

type Talk = Omit<DialogueBoxProps, "onDone" | "name"> & { done: () => void; id: number };

const BUTTON = "min-h-11 rounded-xl px-5 font-extrabold transition-colors";

export default function GameStage({ run, progress, dialogue: Dialogue, settings, onSettings, onStart, onExit, onProgress, onResult }: Props) {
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
  const [keepPortrait, setKeepPortrait] = useState(false);
  const [wheel, setWheel] = useState(false);
  const [credits, setCredits] = useState(false);
  const portrait = useMedia("(orientation: portrait) and (pointer: coarse)");
  const touch = useMedia("(pointer: coarse)");
  const fullscreen = useFullscreen();
  const rotate = portrait && !keepPortrait;
  const heldRef = useRef(false);
  const calmRef = useRef(settings.calm);
  const callbacks = useRef({ onProgress, onResult });

  useEffect(() => {
    callbacks.current = { onProgress, onResult };
  });

  useEffect(() => input.attach(), [input]);

  useEffect(() => {
    input.setEnabled(!talk && !paused && !result && !rotate && !wheel);
  }, [input, talk, paused, result, rotate, wheel]);

  // Jeda dan panduan rotasi menahan scene; dialog menahannya sendiri dari dalam scene.
  const ready = hud !== null;
  useEffect(() => {
    const game = gameRef.current;
    if (!game || !ready) return;
    if (paused || rotate || wheel) {
      if (game.scene.isActive("level")) {
        game.scene.pause("level");
        heldRef.current = true;
      }
    } else if (heldRef.current && !talk) {
      heldRef.current = false;
      input.clear();
      game.scene.resume("level");
    }
  }, [paused, rotate, wheel, ready, talk, input]);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;
    const observer = new ResizeObserver(() => gameRef.current?.scale.refresh());
    observer.observe(parent);
    const release = () => input.clear();
    window.addEventListener("orientationchange", release);
    document.addEventListener("fullscreenchange", release);
    return () => {
      observer.disconnect();
      window.removeEventListener("orientationchange", release);
      document.removeEventListener("fullscreenchange", release);
    };
  }, [input]);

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
      pauseRequest: () => setPaused(true),
      wheelRequest: () => setWheel(true),
      checkpoint: (level, index) => callbacks.current.onProgress((value) => ({ ...value, checkpoint: { level, index } })),
      knowledge: (id) => callbacks.current.onProgress((value) =>
        value.knowledge.includes(id) ? value : { ...value, knowledge: [...value.knowledge, id] }),
      weapon: (weapon) => callbacks.current.onProgress((value) => ({ ...value, weapon })),
      end: (value) => {
        callbacks.current.onResult(value);
        if (value.won) window.setTimeout(() => audio.play("unlock"), 700);
        // Menamatkan level terakhir langsung memutar kredit.
        if (value.won && value.level === "core") window.setTimeout(() => setCredits(true), 1200);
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
        level: getLevel(run.level), checkpoint: run.checkpoint, input, weapons, host, calm: calmRef.current,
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
    setPaused(true);
  }, [talk, result]);

  const resume = useCallback(() => {
    input.clear();
    audio.play("select");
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
      audio.suspend(document.hidden);
      if (document.hidden) pause();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [paused, pause, resume]);

  const pick = useCallback((id: WeaponId) => {
    weapons.select(id);
    onProgress((value) => ({ ...value, weapon: id }));
    setHud((value) => (value ? { ...value, weapon: id } : value));
    audio.play("select");
    input.clear();
    setWheel(false);
  }, [weapons, onProgress, input]);
  const closeWheel = useCallback(() => setWheel(false), []);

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
          <div ref={containerRef} className="absolute inset-0 touch-none select-none" aria-label={`Arena ${level.name}`} />
          {hud && <Hud name={playerName(settings.name)} state={hud} onPause={pause} onWheel={() => { if (!talk && !result && !paused) setWheel(true); }} />}
          {toast && (
            <p role="status" className="pointer-events-none absolute inset-x-0 top-[28%] z-10 mx-auto w-fit max-w-[90%] rounded-xl bg-slate-950/85 px-4 py-2 text-center text-xs font-bold sm:text-sm">
              {toast}
            </p>
          )}
          {!hud && <p className="absolute inset-0 flex items-center justify-center text-sm">{failed ? "Game gagal dimuat. Muat ulang halaman." : "Memuat level..."}</p>}
        </div>
      </div>

      <TouchControls input={input} state={hud} scale={settings.buttonSize} />

      {touch && !fullscreen && !paused && !result && (
        <button type="button" onClick={() => void enterImmersive()} aria-label="Masuk layar penuh" className="absolute left-1/2 top-[max(3.6rem,env(safe-area-inset-top))] z-20 flex size-9 -translate-x-1/2 items-center justify-center rounded-lg bg-slate-950/75">
          <ControlIcon name="expand" />
        </button>
      )}

      {rotate && (
        <div role="dialog" aria-modal="true" aria-label="Putar perangkat" className="absolute inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-slate-950/95 p-6 text-center">
          <svg viewBox="0 0 96 96" aria-hidden="true" className="size-28 motion-safe:animate-pulse" fill="none" stroke="#10b981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="14" y="20" width="30" height="52" rx="6" />
            <rect x="34" y="54" width="52" height="30" rx="6" stroke="#0ea5e9" />
            <path d="M56 14c14 2 24 12 26 26m0 0 6-8m-6 8-9-5" stroke="#f59e0b" />
          </svg>
          <p className="text-xl font-black">Putar perangkat Anda ke posisi horizontal untuk bermain.</p>
          <p className="text-sm text-slate-400">Jika tidak berputar, matikan kunci rotasi di pengaturan HP.</p>
          <button type="button" onClick={() => void enterImmersive()} className={`${BUTTON} bg-emerald-500 text-slate-950`}>Coba layar penuh</button>
          <button type="button" onClick={() => setKeepPortrait(true)} className={`${BUTTON} border border-white/20`}>Tetap main vertikal</button>
          <button type="button" onClick={onExit} className={`${BUTTON} border border-white/20`}>Kembali ke menu</button>
        </div>
      )}

      {wheel && <WeaponWheel owned={weapons.owned} active={weapons.active} onPick={pick} onClose={closeWheel} />}
      {credits && <Credits name={playerName(settings.name)} onClose={() => setCredits(false)} />}

      {talk && <Dialogue key={talk.id} name={playerName(settings.name)} lines={talk.lines} variant={talk.variant} onDone={closeTalk} />}

      {paused && (
        <div role="dialog" aria-modal="true" aria-label="Permainan dijeda" className="absolute inset-0 z-40 overflow-y-auto bg-slate-950/90 p-4">
          <div className="mx-auto max-w-lg">
            <h2 className="text-center text-2xl font-black">Permainan dijeda</h2>
            <p className="mt-2 text-center text-xs text-slate-400">A/D bergerak · W/Space lompat (2x untuk lompatan ganda) · X tembak · C pedang · Shift dash · R Overdrive · Q/E ganti senjata · F JAKIR</p>
            <div className="mt-3 rounded-xl border border-white/10 p-3">
              <SettingsPanel settings={settings} onChange={onSettings} />
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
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
              <button type="button" onClick={() => onStart(run.level, 0)} className={`${BUTTON} border border-white/20`}>Ulangi level</button>
              <button type="button" onClick={onExit} className={`${BUTTON} border border-white/20`}>Pilih level</button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div role="dialog" aria-modal="true" aria-label="Hasil permainan" className="absolute inset-0 z-40 overflow-y-auto bg-slate-950/90 p-4 text-center">
          <div className="mx-auto max-w-md py-4">
            <h2 className={`text-3xl font-black ${result.won ? "text-emerald-300" : "text-sky-300"}`}>{result.won ? `Misi selesai, ${playerName(settings.name)}!` : `Ayo coba lagi, ${playerName(settings.name)}!`}</h2>
            <p className="mt-3 font-bold">Skor {result.score} · Kuman {result.germs} · Info {result.knowledge}</p>
            <p className="mt-1 text-sm text-amber-300">Peringkat {result.rank} · Combo terbaik {result.combo}</p>
            {result.won && !nextLevel && <button type="button" onClick={() => setCredits(true)} className={`${BUTTON} mt-3 bg-amber-400 text-slate-950`}>Lihat kredit</button>}
            {result.won ? (
              <>
                <img src={reward.icon} alt="" className="mx-auto mt-4 size-16 motion-safe:animate-[weapon-get_.8s_cubic-bezier(.2,1.6,.4,1)]" />
                <p className="mt-2 font-black text-amber-300">Senjata terbuka: {reward.name}</p>
                <p className="text-sm text-slate-300">{reward.description}</p>
                <p className="mt-4 text-sm text-slate-300">{LEVEL_END_NOTE[run.level]}</p>
                {!nextLevel && <p className="mt-2 font-black text-emerald-300">Sepuluh penjaga kalah. Kamu menamatkan Guardians of Health!</p>}
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Perhatikan tanda peringatan sebelum serangan datang.</p>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {result.won && nextLevel && (
                <button type="button" autoFocus onClick={() => onStart(nextLevel.id, 0)} className={`${BUTTON} bg-emerald-500 text-slate-950`}>Level berikutnya</button>
              )}
              {!result.won && result.checkpoint > 0 && (
                <button type="button" autoFocus onClick={() => onStart(run.level, result.checkpoint)} className={`${BUTTON} bg-emerald-500 text-slate-950`}>Dari checkpoint</button>
              )}
              <button type="button" onClick={() => onStart(run.level, 0)} className={`${BUTTON} border border-white/20`}>Ulangi level</button>
              <button type="button" onClick={onExit} className={`${BUTTON} border border-white/20`}>Pilih level</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
