"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";

const PlatformerGame = dynamic(() => import("@/components/game/platformer-game"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-sm text-slate-300">
      Memuat dunia permainan...
    </div>
  ),
});

export default function PlatformerPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950 px-3 py-5 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10"
          >
            <ArrowLeft size={18} />
            Menu utama
          </button>

          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300">
            <ShieldCheck size={15} />
            Misi edukasi TBC
          </span>
        </header>

        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <Sparkles size={17} />
            LASKAR ANTI KUMAN
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Guardians of Health
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
            Jadilah pahlawan, bertarung bersama JAKIR, kalahkan sepuluh penjaga wilayah, dan rebut
            senjata baru. Kuman dan bos adalah metafora risiko, bukan gambaran pasien. Ingat, TBC dapat dicegah dan diobati dengan dukungan tenaga kesehatan.
          </p>
        </section>

        <PlatformerGame />

        <section className="mt-6 grid gap-3 sm:grid-cols-3">
          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <h2 className="font-bold text-emerald-300">Ventilasi</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Sirkulasi udara yang baik membantu mengurangi risiko penularan TBC melalui udara.
            </p>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <h2 className="font-bold text-sky-300">Kenali gejala</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Batuk berkepanjangan perlu diperiksakan kepada tenaga kesehatan. Jangan mendiagnosis
              diri sendiri.
            </p>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <h2 className="font-bold text-amber-300">Dukung sesama</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Orang dengan TBC membutuhkan dukungan dan pengobatan yang tepat, bukan stigma atau
              diskriminasi.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
