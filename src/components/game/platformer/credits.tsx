"use client";

import { useEffect } from "react";
import { audio } from "@/game/platformer/systems/audio";

const AUTHOR = "Jakir Apriyan";
const ROLES = [
  "Konsep dan Ide Asli", "Sutradara Game", "Produser", "Desain Game", "Pemrograman", "Desain Level", "Desain Teka-teki",
  "Desain Karakter dan Boss", "Grafis dan Animasi", "Cerita dan Dialog", "Musik dan Efek Suara", "Desain Antarmuka",
  "Materi Edukasi TBC", "Penguji Permainan",
];

export default function Credits({ name, onClose }: { name: string; onClose: () => void }) {
  useEffect(() => {
    audio.unlock();
    audio.music("ending");
    return () => audio.music("menu");
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="Kredit" className="fixed inset-0 z-[70] !m-0 overflow-hidden bg-slate-950 text-center text-white">
      <div className="h-full overflow-y-auto motion-safe:overflow-hidden">
        <div className="space-y-10 px-6 py-8 motion-safe:animate-[credits_60s_linear_forwards]">
          <div>
            <p className="text-sm font-black tracking-[.4em] text-emerald-300">TAMAT</p>
            <h2 className="mt-3 text-3xl font-black sm:text-5xl">LASKAR ANTI KUMAN</h2>
            <p className="mt-1 text-lg font-bold text-sky-300">Guardians of Health</p>
          </div>
          <p className="mx-auto max-w-md text-slate-300">Sepuluh penjaga telah kalah. Berkat {name} dan JAKIR, udara kembali mengalir.</p>
          {ROLES.map((role) => (
            <div key={role}>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">{role}</p>
              <p className="mt-1 text-2xl font-black">{AUTHOR}</p>
            </div>
          ))}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Pemeran Utama</p>
            <p className="mt-1 text-xl font-black">{name}</p>
            <p className="text-xl font-black text-red-300">JAKIR</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Para Pendamping</p>
            <p className="mt-1 text-lg font-black">Sekar · Badak · Elang · Kancil</p>
          </div>
          <p className="mx-auto max-w-md text-sm text-slate-300">TBC dapat dicegah dan diobati. Periksakan diri, jalani pengobatan sampai tuntas, dan saling mendukung.</p>
          <p className="pb-10 text-xl font-black">Terima kasih sudah bermain, {name}!<br />© Jakir Apriyan</p>
        </div>
      </div>
      <button type="button" onClick={onClose} className="absolute bottom-4 right-4 min-h-11 rounded-xl border border-white/30 bg-slate-950/90 px-5 font-bold">Tutup</button>
    </div>
  );
}
