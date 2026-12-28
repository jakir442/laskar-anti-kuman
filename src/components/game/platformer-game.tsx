"use client";

import { useCallback, useEffect, useState } from "react";
import DialogueBox from "@/components/game/platformer/dialogue-box";
import GameStage from "@/components/game/platformer/game-stage";
import LevelSelect from "@/components/game/platformer/level-select";
import { applyResult, emptyProgress, loadProgress, saveProgress, type Progress } from "@/game/platformer/systems/progression";
import type { LevelId } from "@/game/platformer/types";

export type Run = { id: number; level: LevelId; fromCheckpoint: boolean };

export default function PlatformerGame() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => saveProgress(progress), [progress]);

  const start = useCallback((level: LevelId, fromCheckpoint: boolean) => {
    setProgress((value) => ({ ...value, lastLevel: level, checkpoint: fromCheckpoint ? level : null }));
    setRun((value) => ({ id: (value?.id ?? 0) + 1, level, fromCheckpoint }));
  }, []);

  return (
    <>
      <LevelSelect
        progress={progress}
        onStart={start}
        onReset={() => setProgress(emptyProgress())}
        onWeapon={(weapon) => setProgress((value) => ({ ...value, weapon }))}
      />
      {run && (
        <GameStage
          key={run.id}
          run={run}
          progress={progress}
          dialogue={DialogueBox}
          onStart={start}
          onExit={() => setRun(null)}
          onProgress={(update) => setProgress(update)}
          onResult={(result) => setProgress((value) => applyResult(value, result))}
        />
      )}
    </>
  );
}
