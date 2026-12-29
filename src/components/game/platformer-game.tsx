"use client";

import { useCallback, useEffect, useState } from "react";
import DialogueBox from "@/components/game/platformer/dialogue-box";
import GameStage from "@/components/game/platformer/game-stage";
import LevelSelect from "@/components/game/platformer/level-select";
import { audio } from "@/game/platformer/systems/audio";
import { enterImmersive, leaveImmersive } from "@/game/platformer/systems/display";
import { applyResult, emptyProgress, loadProgress, saveProgress, type Progress } from "@/game/platformer/systems/progression";
import { loadSettings, saveSettings, type Settings } from "@/game/platformer/systems/settings";
import type { LevelId } from "@/game/platformer/types";

export type Run = { id: number; level: LevelId; checkpoint: number };

export default function PlatformerGame() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => saveProgress(progress), [progress]);
  useEffect(() => {
    audio.apply(settings);
    saveSettings(settings);
  }, [settings]);

  // Meninggalkan halaman: hentikan musik dan lepas layar penuh.
  useEffect(() => () => {
    audio.music(null);
    void leaveImmersive();
  }, []);

  const start = useCallback((level: LevelId, checkpoint: number) => {
    audio.unlock();
    audio.play("select");
    void enterImmersive();
    setProgress((value) => ({ ...value, lastLevel: level, checkpoint: checkpoint ? { level, index: checkpoint } : null }));
    setRun((value) => ({ id: (value?.id ?? 0) + 1, level, checkpoint }));
  }, []);

  const exit = () => {
    setRun(null);
    void leaveImmersive();
    audio.music("menu");
  };

  // Browser hanya mengizinkan suara setelah interaksi pertama.
  const wake = () => {
    audio.unlock();
    if (!run) audio.music("menu");
  };

  return (
    <div onPointerDownCapture={wake} onKeyDownCapture={wake}>
      <LevelSelect
        progress={progress}
        settings={settings}
        onSettings={setSettings}
        onStart={start}
        onReset={() => setProgress(emptyProgress())}
        onWeapon={(weapon) => {
          audio.play("select");
          setProgress((value) => ({ ...value, weapon }));
        }}
      />
      {run && (
        <GameStage
          key={run.id}
          run={run}
          progress={progress}
          settings={settings}
          onSettings={setSettings}
          dialogue={DialogueBox}
          onStart={start}
          onExit={exit}
          onProgress={(update) => setProgress(update)}
          onResult={(result) => setProgress((value) => applyResult(value, result))}
        />
      )}
    </div>
  );
}
