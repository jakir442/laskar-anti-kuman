"use client";

import { useEffect, useRef } from "react";
import type PhaserType from "phaser";

type PhaserGameProps = {
  onExit: () => void;
};

export default function PhaserGame({ onExit }: PhaserGameProps) {
  const gameContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: PhaserType.Game | undefined;
    let cancelled = false;

    async function initializeGame() {
      const [PhaserModule, SceneModule] = await Promise.all([
        import("phaser"),
        import("@/game/scenes/ShooterScene"),
      ]);

      if (cancelled || !gameContainerRef.current) return;

      const Phaser = PhaserModule.default;

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: gameContainerRef.current,
        width: 960,
        height: 540,
        backgroundColor: "#f8fafc",
        physics: {
          default: "arcade",
          arcade: {
            debug: false,
          },
        },
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        scene: [SceneModule.default],
        render: {
          antialias: true,
          pixelArt: false,
        },
      });
    }

    void initializeGame();

    return () => {
      cancelled = true;
      game?.destroy(true);
      game = undefined;
    };
  }, []);

  return (
    <section className="w-full">
      <div
        ref={gameContainerRef}
        className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-surface shadow-xl [&_canvas]:block [&_canvas]:h-auto [&_canvas]:w-full"
        aria-label="Arena mini-game Laskar Anti Kuman"
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Kumpulkan item pencegahan dan hindari kuman!
        </p>

        <button
          type="button"
          onClick={onExit}
          className="min-h-11 rounded-xl border border-border bg-surface px-5 py-2 font-semibold transition-colors hover:bg-surface-muted"
        >
          Kembali
        </button>
      </div>
    </section>
  );
}
