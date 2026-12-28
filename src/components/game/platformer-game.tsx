"use client";

import { useEffect, useRef } from "react";
import type PhaserType from "phaser";
import PlatformerScene from "@/game/platformer/scenes/platformer-scene";
import { PLATFORMER_CONFIG } from "@/game/platformer/config";

export default function PlatformerGame() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    let game: PhaserType.Game | null = null;
    let cancelled = false;

    async function initializeGame() {
      const Phaser = await import("phaser");

      if (cancelled || !containerRef.current) return;

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent,
        width: PLATFORMER_CONFIG.width,
        height: PLATFORMER_CONFIG.height,
        backgroundColor: "#0f172a",
        pixelArt: false,
        antialias: true,
        roundPixels: true,
        physics: {
          default: "arcade",
          arcade: {
            debug: false,
            gravity: { x: 0, y: 0 },
          },
        },
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
          width: PLATFORMER_CONFIG.width,
          height: PLATFORMER_CONFIG.height,
        },
        render: {
          powerPreference: "high-performance",
          preserveDrawingBuffer: false,
        },
        scene: [PlatformerScene],
      });
    }

    void initializeGame().catch((error: unknown) => {
      if (!cancelled) {
        console.error("Gagal menginisialisasi game Phaser:", error);
      }
    });

    return () => {
      cancelled = true;
      game?.destroy(true);
      game = null;
    };
  }, []);

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="mx-auto w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-2xl"
        style={{
          aspectRatio: "16 / 9",
          maxWidth: "1200px",
          touchAction: "none",
        }}
      />

      <p className="mx-auto mt-3 max-w-5xl px-2 text-center text-sm text-slate-400">
        Desktop: A/D atau panah untuk bergerak, W/Space untuk lompat, X untuk menembak, Shift untuk
        dash, dan P untuk jeda. Di perangkat sentuh, gunakan tombol pada layar.
      </p>
    </div>
  );
}
