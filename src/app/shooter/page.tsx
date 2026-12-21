"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";

const PhaserGame = dynamic(() => import("@/components/game/phaser-game"), { ssr: false });

export default function ShooterPage() {
  const [showGame, setShowGame] = useState(true);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <span aria-hidden="true">←</span>
          Menu Utama
        </Link>

        <header className="mb-7 mt-6">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-primary-700">
            Laskar Anti Kuman
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Misi Lawan Kuman</h1>

          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
            Bertahan selama 45 detik, kumpulkan item pencegahan, dan hindari kuman. Setiap item yang
            terkumpul menambah skor.
          </p>
        </header>

        {showGame ? (
          <PhaserGame onExit={() => setShowGame(false)} />
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center">
            <h2 className="text-xl font-bold">Misi dijeda</h2>
            <p className="mt-2 text-muted-foreground">
              Kamu dapat kembali ke menu atau memulai misi baru.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowGame(true)}
                className="min-h-11 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Mulai Misi Lagi
              </button>

              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-xl border border-border px-5 py-3 font-semibold hover:bg-surface-muted"
              >
                Menu Utama
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
