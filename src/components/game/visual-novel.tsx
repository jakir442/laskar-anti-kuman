"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

/* ------------------------------------------------------------------ */
/* Tipe & data cerita                                                  */
/* ------------------------------------------------------------------ */

type SceneVariant = "living" | "window" | "dining" | "porch";
type Outcome = "best" | "partial" | "learn";
type Mood = "neutral" | "happy" | "thinking";

type Choice = {
  id: string;
  text: string;
  points: number;
  feedback: string;
  explanation: string;
};

type StoryScene = {
  topic: string;
  location: string;
  variant: SceneVariant;
  speaker: string;
  dialogue: string;
  question: string;
  choices: Choice[];
};

const scenes: StoryScene[] = [
  {
    topic: "Ventilasi udara",
    location: "Ruang keluarga",
    variant: "living",
    speaker: "Pak Budi",
    dialogue:
      "Wah, ruangan ini terasa pengap. Jendela juga tertutup sejak pagi. Menurutmu, apa yang sebaiknya kita lakukan?",
    question: "Apa tindakan yang paling tepat?",
    choices: [
      {
        id: "open-window",
        text: "Membuka jendela agar pertukaran udara lebih baik.",
        points: 25,
        feedback: "Pilihan yang tepat!",
        explanation:
          "Ventilasi yang baik membantu mengurangi penumpukan partikel infeksius di udara. Namun, ventilasi saja tidak menjamin risiko penularan hilang sepenuhnya.",
      },
      {
        id: "use-perfume",
        text: "Menyemprotkan pengharum ruangan.",
        points: 0,
        feedback: "Belum tepat.",
        explanation:
          "Pengharum ruangan tidak menghilangkan bakteri penyebab TBC dari udara. Yang lebih penting adalah pertukaran udara yang baik.",
      },
      {
        id: "close-window",
        text: "Membiarkan jendela tetap tertutup sepanjang hari.",
        points: 0,
        feedback: "Coba pikirkan lagi.",
        explanation:
          "Ruangan dengan pertukaran udara yang buruk dapat membuat partikel infeksius bertahan dan terkumpul di udara.",
      },
    ],
  },
  {
    topic: "Etika batuk",
    location: "Dekat jendela",
    variant: "window",
    speaker: "Pak Budi",
    dialogue:
      "Bagus, udara sekarang bisa bersirkulasi lebih baik. Oh iya, kalau seseorang batuk, bagaimana cara yang sebaiknya dilakukan?",
    question: "Pilih tindakan yang benar.",
    choices: [
      {
        id: "cover-cough",
        text: "Menutup mulut dan hidung dengan tisu atau siku bagian dalam saat batuk.",
        points: 25,
        feedback: "Hebat, itu kebiasaan yang baik!",
        explanation:
          "Etika batuk membantu mengurangi penyebaran percikan dan partikel pernapasan. Buang tisu bekas dengan benar dan bersihkan tangan.",
      },
      {
        id: "cover-hand",
        text: "Menutup batuk dengan telapak tangan, lalu menyentuh benda di sekitarnya.",
        points: 10,
        feedback: "Sudah berusaha, tetapi ada cara yang lebih baik.",
        explanation:
          "Jika menggunakan tangan, kuman dapat berpindah ke benda yang disentuh. Gunakan tisu atau siku bagian dalam dan bersihkan tangan.",
      },
      {
        id: "ignore-cough",
        text: "Batuk tanpa menutup mulut dan hidung.",
        points: 0,
        feedback: "Kebiasaan ini perlu diperbaiki.",
        explanation:
          "Saat batuk, partikel pernapasan dapat tersebar ke udara. Terapkan etika batuk untuk membantu melindungi orang di sekitar.",
      },
    ],
  },
  {
    topic: "Pemeriksaan kesehatan",
    location: "Meja makan",
    variant: "dining",
    speaker: "Pak Budi",
    dialogue:
      "Tetangga kita sudah beberapa minggu mengalami batuk dan tampak tidak sehat. Kita tidak bisa memastikan penyebabnya hanya dari melihat gejala.",
    question: "Apa yang sebaiknya disarankan?",
    choices: [
      {
        id: "health-check",
        text: "Menyarankan pemeriksaan ke fasilitas kesehatan agar mendapat penilaian yang tepat.",
        points: 25,
        feedback: "Benar sekali!",
        explanation:
          "Batuk berkepanjangan dapat memiliki berbagai penyebab. Pemeriksaan tenaga kesehatan diperlukan untuk menilai apakah seseorang mengalami TBC atau kondisi lain.",
      },
      {
        id: "self-diagnose",
        text: "Langsung menyimpulkan bahwa tetangga tersebut pasti terkena TBC.",
        points: 0,
        feedback: "Jangan terburu-buru menyimpulkan.",
        explanation:
          "Gejala saja tidak cukup untuk memastikan TBC. Diagnosis perlu dilakukan oleh tenaga kesehatan melalui pemeriksaan yang sesuai.",
      },
      {
        id: "ignore-symptoms",
        text: "Mengabaikannya karena batuk pasti akan sembuh sendiri.",
        points: 0,
        feedback: "Gejala yang menetap tidak sebaiknya diabaikan.",
        explanation:
          "Batuk yang berkepanjangan atau gejala lain yang mengkhawatirkan perlu diperiksa oleh tenaga kesehatan.",
      },
    ],
  },
  {
    topic: "Dukungan tanpa stigma",
    location: "Teras rumah",
    variant: "porch",
    speaker: "Pak Budi",
    dialogue:
      "Tetangga kita akhirnya sedang menjalani pemeriksaan dan pengobatan. Bagaimana kita sebaiknya bersikap kepadanya?",
    question: "Pilih sikap yang paling tepat.",
    choices: [
      {
        id: "support",
        text: "Memberikan dukungan, menghormatinya, dan tidak menjauhi atau mempermalukannya.",
        points: 25,
        feedback: "Kamu pahlawan yang peduli!",
        explanation:
          "Dukungan dan sikap tanpa stigma membantu orang menjalani pemeriksaan serta pengobatan. Ikuti juga saran tenaga kesehatan untuk melindungi diri dan orang lain.",
      },
      {
        id: "spread-rumor",
        text: "Menyebarkan kabar tentang penyakitnya kepada semua orang.",
        points: 0,
        feedback: "Privasi dan martabat orang lain harus dihormati.",
        explanation:
          "Jangan menyebarkan informasi kesehatan pribadi atau mempermalukan seseorang. Berikan dukungan dan hormati privasinya.",
      },
      {
        id: "isolate-person",
        text: "Mengucilkannya tanpa memahami saran pencegahan dari tenaga kesehatan.",
        points: 0,
        feedback: "Hindari stigma terhadap orang yang sakit.",
        explanation:
          "TBC dapat diobati. Sikap diskriminatif tidak membantu proses pemulihan. Ikuti panduan tenaga kesehatan terkait pencegahan penularan.",
      },
    ],
  },
];

const bestOf = (scene: StoryScene) => scene.choices.reduce((a, b) => (b.points > a.points ? b : a));

const MAX_SCORE = scenes.reduce((sum, scene) => sum + bestOf(scene).points, 0);

const outcomeOf = (choice: Choice): Outcome =>
  choice.points >= bestOf({ choices: [choice] } as StoryScene).points && choice.points >= 25
    ? "best"
    : choice.points > 0
      ? "partial"
      : "learn";

/* Ikon + teks + warna: status tidak bergantung pada warna saja */
const outcomeStyle: Record<
  Outcome,
  {
    label: string;
    icon: IconName;
    panel: string;
    title: string;
    badge: string;
    choice: string;
  }
> = {
  best: {
    label: "Tepat",
    icon: "check",
    panel: "border-success bg-primary-50",
    title: "text-primary-900",
    badge: "bg-success text-ink-0",
    choice: "border-success bg-primary-50 shadow-[0_3px_0_0_var(--color-primary-300)]",
  },
  partial: {
    label: "Hampir tepat",
    icon: "bulb",
    panel: "border-accent-600 bg-accent-50",
    title: "text-accent-900",
    badge: "bg-accent-300 text-ink-900",
    choice: "border-accent-600 bg-accent-50 shadow-[0_3px_0_0_var(--color-accent-300)]",
  },
  learn: {
    label: "Belum tepat",
    icon: "x",
    panel: "border-danger bg-danger-50",
    title: "text-danger-700",
    badge: "bg-danger text-ink-0",
    choice: "border-danger bg-danger-50 shadow-[0_3px_0_0_var(--color-danger-100)]",
  },
};

const easing = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Gaya tombol (sama dengan menu utama)                                */
/* ------------------------------------------------------------------ */

const buttonBase =
  "inline-flex min-h-12 select-none items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-extrabold transition-all duration-150 focus-visible:outline-offset-4";

const buttonPrimary = `${buttonBase} bg-primary text-primary-foreground shadow-[0_5px_0_0_var(--color-primary-700)] hover:bg-primary-hover active:translate-y-[3px] active:bg-primary-pressed active:shadow-[0_2px_0_0_var(--color-primary-700)]`;

const buttonSecondary = `${buttonBase} border-2 border-secondary-strong bg-surface text-secondary-strong shadow-[0_4px_0_0_var(--color-secondary-300)] hover:bg-secondary-100 active:translate-y-[2px] active:bg-secondary-300 active:text-secondary-900 active:shadow-[0_2px_0_0_var(--color-secondary-300)]`;

/* ------------------------------------------------------------------ */
/* Ikon                                                                */
/* ------------------------------------------------------------------ */

type IconName =
  | "arrow-left"
  | "arrow"
  | "check"
  | "x"
  | "bulb"
  | "pin"
  | "star"
  | "refresh"
  | "trophy"
  | "sprout"
  | "home";

const iconPaths: Record<IconName, ReactNode> = {
  "arrow-left": <path d="M19 12H5m6-6-6 6 6 6" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />,
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 4v7h-7" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 21h8M12 17v4" />
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 21v-8" />
      <path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6Z" />
      <path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5Z" />
    </>
  ),
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M10 20v-5h4v5" />
    </>
  ),
};

function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {iconPaths[name]}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Ilustrasi: latar adegan & karakter                                  */
/* ------------------------------------------------------------------ */

const INK = "var(--color-ink-900)";

function SceneBackdrop({ variant }: { variant: SceneVariant }) {
  return (
    <svg
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    >
      {variant === "living" && (
        <>
          <rect width="800" height="450" fill="var(--color-accent-100)" />
          <rect y="300" width="800" height="150" fill="#E9CFA3" />
          <path d="M0 300H800" stroke="#B98A4E" strokeWidth="4" />
          <path d="M0 345H800M0 390H800M0 430H800" stroke="#B98A4E" strokeWidth="2" opacity=".5" />
          <rect
            x="80"
            y="60"
            width="210"
            height="170"
            rx="10"
            fill="var(--color-secondary-100)"
            stroke={INK}
            strokeWidth="4"
          />
          <path d="M185 60V230M80 145H290" stroke={INK} strokeWidth="4" />
          <path
            d="M110 105q20-12 40 0t40 0"
            fill="none"
            stroke="var(--color-ink-400)"
            strokeWidth="4"
            strokeLinecap="round"
            opacity=".6"
          />
          <rect
            x="350"
            y="190"
            width="270"
            height="115"
            rx="28"
            fill="var(--color-primary-600)"
            stroke={INK}
            strokeWidth="4"
          />
          <rect
            x="325"
            y="240"
            width="320"
            height="75"
            rx="28"
            fill="var(--color-primary-500)"
            stroke={INK}
            strokeWidth="4"
          />
          <path d="M715 120V305" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path
            d="M685 120h60l-12-52h-36Z"
            fill="var(--color-accent-300)"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </>
      )}

      {variant === "window" && (
        <>
          <rect width="800" height="450" fill="var(--color-accent-50)" />
          <rect y="300" width="800" height="150" fill="#E9CFA3" />
          <path d="M0 300H800" stroke="#B98A4E" strokeWidth="4" />
          <path d="M0 345H800M0 390H800M0 430H800" stroke="#B98A4E" strokeWidth="2" opacity=".5" />
          <rect
            x="70"
            y="50"
            width="260"
            height="190"
            rx="10"
            fill="var(--color-secondary-300)"
            stroke={INK}
            strokeWidth="4"
          />
          <circle
            cx="260"
            cy="110"
            r="26"
            fill="var(--color-accent-300)"
            stroke={INK}
            strokeWidth="3"
          />
          <path
            d="M100 190q40-24 80 0t80 0"
            fill="none"
            stroke="var(--color-ink-0)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M100 150q30-18 60 0t60 0"
            fill="none"
            stroke="var(--color-ink-0)"
            strokeWidth="5"
            strokeLinecap="round"
            opacity=".8"
          />
          <path
            d="M70 50 30 80v190l40-30Z"
            fill="var(--color-ink-0)"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="440"
            y="200"
            width="60"
            height="100"
            rx="8"
            fill="#B98A4E"
            stroke={INK}
            strokeWidth="4"
          />
          <circle
            cx="470"
            cy="170"
            r="38"
            fill="var(--color-primary-500)"
            stroke={INK}
            strokeWidth="4"
          />
          <circle
            cx="440"
            cy="190"
            r="26"
            fill="var(--color-primary-400)"
            stroke={INK}
            strokeWidth="4"
          />
          <circle
            cx="505"
            cy="188"
            r="24"
            fill="var(--color-primary-600)"
            stroke={INK}
            strokeWidth="4"
          />
        </>
      )}

      {variant === "dining" && (
        <>
          <rect width="800" height="450" fill="var(--color-primary-50)" />
          <rect y="300" width="800" height="150" fill="var(--color-ink-100)" />
          <path d="M0 300H800" stroke="var(--color-ink-300)" strokeWidth="4" />
          <path d="M520 0V90" stroke={INK} strokeWidth="4" />
          <path
            d="M470 90h100l-16-34h-68Z"
            fill="var(--color-accent-300)"
            stroke={INK}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="90"
            y="70"
            width="170"
            height="120"
            rx="10"
            fill="var(--color-ink-0)"
            stroke={INK}
            strokeWidth="4"
          />
          <circle
            cx="175"
            cy="130"
            r="26"
            fill="var(--color-accent-300)"
            stroke={INK}
            strokeWidth="3"
          />
          <path d="M100 180c30-34 60-34 90-8s50 8 60-2v22H100Z" fill="var(--color-primary-300)" />
          <ellipse cx="400" cy="300" rx="230" ry="34" fill="#E9CFA3" stroke={INK} strokeWidth="4" />
          <path d="M240 320v90M560 320v90" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <ellipse
            cx="330"
            cy="294"
            rx="40"
            ry="10"
            fill="var(--color-ink-0)"
            stroke={INK}
            strokeWidth="3"
          />
          <ellipse
            cx="470"
            cy="294"
            rx="40"
            ry="10"
            fill="var(--color-ink-0)"
            stroke={INK}
            strokeWidth="3"
          />
          <rect
            x="392"
            y="262"
            width="26"
            height="32"
            rx="6"
            fill="var(--color-secondary-300)"
            stroke={INK}
            strokeWidth="3"
          />
        </>
      )}

      {variant === "porch" && (
        <>
          <rect width="800" height="450" fill="var(--color-secondary-100)" />
          <circle
            cx="680"
            cy="80"
            r="34"
            fill="var(--color-accent-300)"
            stroke={INK}
            strokeWidth="3"
          />
          <path
            d="M80 90q20-30 50-18 14-24 46-10 26-6 36 22H80Z"
            fill="var(--color-ink-0)"
            opacity=".9"
          />
          <rect
            x="30"
            y="60"
            width="320"
            height="250"
            fill="var(--color-accent-100)"
            stroke={INK}
            strokeWidth="4"
          />
          <rect
            x="130"
            y="120"
            width="110"
            height="190"
            rx="8"
            fill="#B98A4E"
            stroke={INK}
            strokeWidth="4"
          />
          <circle cx="222" cy="220" r="6" fill={INK} />
          <rect y="300" width="800" height="150" fill="#E9CFA3" />
          <path d="M0 300H800" stroke="#B98A4E" strokeWidth="4" />
          <path d="M0 345H800M0 390H800M0 430H800" stroke="#B98A4E" strokeWidth="2" opacity=".5" />
          <circle
            cx="500"
            cy="270"
            r="48"
            fill="var(--color-primary-300)"
            stroke={INK}
            strokeWidth="4"
          />
          <circle
            cx="560"
            cy="282"
            r="38"
            fill="var(--color-primary-500)"
            stroke={INK}
            strokeWidth="4"
          />
          <circle
            cx="630"
            cy="276"
            r="50"
            fill="var(--color-primary-600)"
            stroke={INK}
            strokeWidth="4"
          />
        </>
      )}
    </svg>
  );
}

function PakBudi({ mood }: { mood: Mood }) {
  const skin = "#D9A273";
  const mouth =
    mood === "happy"
      ? "M94 98q16 15 32 0"
      : mood === "thinking"
        ? "M99 100q11-5 22 0"
        : "M100 99h20";

  return (
    <svg viewBox="0 0 220 300" aria-hidden="true" className="h-full w-auto overflow-visible">
      {/* kaki & sepatu */}
      <rect
        x="76"
        y="232"
        width="28"
        height="56"
        rx="8"
        fill="var(--color-ink-800)"
        stroke={INK}
        strokeWidth="3"
      />
      <rect
        x="116"
        y="232"
        width="28"
        height="56"
        rx="8"
        fill="var(--color-ink-800)"
        stroke={INK}
        strokeWidth="3"
      />
      <ellipse cx="86" cy="290" rx="22" ry="9" fill={INK} />
      <ellipse cx="136" cy="290" rx="22" ry="9" fill={INK} />
      {/* lengan */}
      <rect
        x="22"
        y="138"
        width="30"
        height="104"
        rx="15"
        fill="var(--color-secondary-600)"
        stroke={INK}
        strokeWidth="3"
      />
      <rect
        x="168"
        y="138"
        width="30"
        height="104"
        rx="15"
        fill="var(--color-secondary-600)"
        stroke={INK}
        strokeWidth="3"
      />
      <circle cx="37" cy="248" r="14" fill={skin} stroke={INK} strokeWidth="3" />
      <circle cx="183" cy="248" r="14" fill={skin} stroke={INK} strokeWidth="3" />
      {/* badan */}
      <path
        d="M48 150q0-32 32-36h60q32 4 32 36v96H48Z"
        fill="var(--color-secondary-600)"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M90 116l20 28 20-28Z"
        fill="var(--color-ink-0)"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="100" y="98" width="20" height="24" fill={skin} />
      {/* kepala */}
      <circle cx="70" cy="76" r="9" fill={skin} stroke={INK} strokeWidth="3" />
      <circle cx="150" cy="76" r="9" fill={skin} stroke={INK} strokeWidth="3" />
      <ellipse cx="110" cy="72" rx="40" ry="46" fill={skin} stroke={INK} strokeWidth="3" />
      <path
        d="M69 68q-4-44 41-44t41 44q-12-18-41-18T69 68Z"
        fill="var(--color-ink-300)"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* kacamata */}
      <circle
        cx="94"
        cy="76"
        r="13"
        fill="var(--color-ink-0)"
        fillOpacity=".4"
        stroke={INK}
        strokeWidth="3"
      />
      <circle
        cx="126"
        cy="76"
        r="13"
        fill="var(--color-ink-0)"
        fillOpacity=".4"
        stroke={INK}
        strokeWidth="3"
      />
      <path d="M107 76h6" stroke={INK} strokeWidth="3" />
      <circle cx="94" cy="77" r="3.4" fill={INK} />
      <circle cx="126" cy="77" r="3.4" fill={INK} />
      <path
        d="M82 58q12-6 24 0M114 58q12-6 24 0"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="80" cy="96" r="6" fill="#E99A8A" opacity=".6" />
      <circle cx="140" cy="96" r="6" fill="#E99A8A" opacity=".6" />
      <path d={mouth} fill="none" stroke="#7A3B33" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen kecil                                                      */
/* ------------------------------------------------------------------ */

function StepBar({
  current,
  total,
  finished,
}: {
  current: number;
  total: number;
  finished: boolean;
}) {
  const done = finished ? total : current;
  return (
    <div
      role="progressbar"
      aria-label="Progres chapter"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-valuetext={finished ? "Chapter selesai" : `Misi ${current + 1} dari ${total}`}
      className="mx-auto flex max-w-6xl gap-1.5 px-4 pb-3 sm:px-6"
    >
      {Array.from({ length: total }).map((_, index) => {
        const isDone = index < done;
        const isNow = !finished && index === current;
        return (
          <span
            key={index}
            className={`h-2.5 flex-1 rounded-full border-2 transition-colors duration-300 ${
              isDone
                ? "border-primary-700 bg-primary-600"
                : isNow
                  ? "border-ink-900 bg-accent-300"
                  : "border-ink-200 bg-ink-200"
            }`}
          />
        );
      })}
    </div>
  );
}

function ScoreRing({
  percent,
  className,
  tone,
}: {
  percent: number;
  className?: string;
  tone: "success" | "info";
}) {
  const stroke = tone === "success" ? "var(--color-primary-600)" : "var(--color-secondary-600)";
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label={`Skor ${percent} persen`}
    >
      <circle cx="60" cy="60" r="50" fill="var(--color-ink-0)" />
      <circle cx="60" cy="60" r="44" fill="none" stroke="var(--color-ink-200)" strokeWidth="12" />
      <motion.circle
        cx="60"
        cy="60"
        r="44"
        fill="none"
        stroke={stroke}
        strokeWidth="12"
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: Math.max(percent, 1) / 100 }}
        transition={{ duration: 1, delay: 0.25, ease: easing }}
      />
      <text
        x="60"
        y="68"
        textAnchor="middle"
        fontSize="26"
        fontWeight="900"
        fill="var(--color-ink-900)"
      >
        {percent}%
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen utama                                                      */
/* ------------------------------------------------------------------ */

type VisualNovelProps = {
  onExit: () => void;
};

export default function VisualNovel({ onExit }: VisualNovelProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<Choice | null>(null);
  const [answers, setAnswers] = useState<Choice[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const continueRef = useRef<HTMLButtonElement>(null);
  const stayRef = useRef<HTMLButtonElement>(null);
  const leaveRef = useRef<HTMLButtonElement>(null);
  const exitTriggerRef = useRef<HTMLButtonElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const confirmTitleId = useId();

  const scene = scenes[sceneIndex];
  const score = answers.reduce((sum, item) => sum + item.points, 0);
  const percent = Math.round((score / MAX_SCORE) * 100);
  const isPositive = percent >= 80;
  const selectedOutcome = selectedChoice ? outcomeOf(selectedChoice) : null;
  const bestChoice = bestOf(scene);

  const mood: Mood = isFinished
    ? isPositive
      ? "happy"
      : "neutral"
    : selectedOutcome === "best"
      ? "happy"
      : selectedOutcome === "learn"
        ? "thinking"
        : "neutral";

  const chooseAnswer = useCallback(
    (choice: Choice) => {
      if (selectedChoice || isFinished) return;
      setSelectedChoice(choice);
      setAnswers((current) => [...current, choice]);
    },
    [selectedChoice, isFinished],
  );

  function continueStory() {
    if (!selectedChoice) return;

    if (sceneIndex < scenes.length - 1) {
      setSceneIndex((index) => index + 1);
      setSelectedChoice(null);
    } else {
      setIsFinished(true);
    }
    topRef.current?.scrollIntoView({ block: "start" });
  }

  function restartChapter() {
    setSceneIndex(0);
    setSelectedChoice(null);
    setAnswers([]);
    setIsFinished(false);
    topRef.current?.scrollIntoView({ block: "start" });
  }

  function requestExit() {
    if (isFinished || (sceneIndex === 0 && !selectedChoice)) {
      onExit();
      return;
    }
    setConfirmExit(true);
  }

  /* Pintasan keyboard: A/B/C atau 1/2/3 untuk memilih jawaban */
  useEffect(() => {
    if (isFinished || selectedChoice || confirmExit) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const index =
        "abc".includes(key) && key.length === 1 ? "abc".indexOf(key) : ["1", "2", "3"].indexOf(key);
      const choice = index >= 0 ? scene.choices[index] : undefined;
      if (choice) chooseAnswer(choice);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFinished, selectedChoice, confirmExit, scene, chooseAnswer]);

  /* Setelah menjawab: pindahkan fokus ke tombol lanjut dan tampilkan feedback */
  useEffect(() => {
    if (!selectedChoice) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      continueRef.current?.focus({ preventScroll: true });
      continueRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center",
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [selectedChoice]);

  /* Dialog konfirmasi keluar: fokus awal, Escape, jebakan fokus */
  useEffect(() => {
    if (!confirmExit) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stayRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setConfirmExit(false);
        return;
      }
      if (event.key !== "Tab") return;
      const stay = stayRef.current;
      const leave = leaveRef.current;
      if (!stay || !leave) return;
      if (event.shiftKey && document.activeElement === stay) {
        event.preventDefault();
        leave.focus();
      } else if (!event.shiftKey && document.activeElement === leave) {
        event.preventDefault();
        stay.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const trigger = exitTriggerRef.current;
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [confirmExit]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={topRef}
        className="relative min-h-dvh overflow-x-clip bg-background text-foreground"
      >
        {/* Latar dekoratif */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 size-[22rem] rounded-full bg-primary-100 opacity-70 blur-3xl" />
          <div className="absolute -right-16 top-40 size-[20rem] rounded-full bg-secondary-100 opacity-80 blur-3xl" />
        </div>

        {/* ---------------------------------------------------------- */}
        {/* Header                                                      */}
        {/* ---------------------------------------------------------- */}
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <button
              ref={exitTriggerRef}
              type="button"
              onClick={requestExit}
              aria-label="Keluar dari permainan"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold transition-colors hover:bg-surface-muted"
            >
              <Icon name="arrow-left" />
              <span className="hidden sm:inline">Keluar</span>
            </button>

            <div className="text-center leading-tight">
              <p className="text-[11px] font-extrabold tracking-[.18em] text-primary-700 sm:text-xs">
                CHAPTER 01
              </p>
              <p className="text-sm font-black sm:text-base">Rumah Pak Budi</p>
            </div>

            <div
              className="flex min-h-11 items-center gap-2 rounded-2xl border-2 border-ink-900 bg-surface px-3 shadow-[0_3px_0_0_var(--color-ink-900)]"
              aria-label={`Skor ${score} dari ${MAX_SCORE}`}
            >
              <Icon name="star" className="size-5 fill-accent-300 text-ink-900" />
              <motion.span
                key={score}
                initial={{ scale: 1.35 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 16 }}
                className="font-mono text-base font-black"
              >
                {score}
              </motion.span>
              <span className="font-mono text-xs text-muted-foreground">/{MAX_SCORE}</span>
            </div>
          </div>

          <StepBar current={sceneIndex} total={scenes.length} finished={isFinished} />
        </header>

        <main className="relative z-10 mx-auto max-w-5xl px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
          <AnimatePresence mode="wait">
            {!isFinished ? (
              <motion.div
                key={`scene-${sceneIndex}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {/* Adegan */}
                <section
                  aria-label={`Adegan: ${scene.location}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-3xl border-2 border-ink-900 bg-primary-50 shadow-[0_6px_0_0_var(--color-ink-900)] sm:aspect-[16/8]"
                >
                  <SceneBackdrop variant={scene.variant} />

                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[-6%] right-[8%] h-[96%] sm:right-[14%]"
                  >
                    <PakBudi mood={mood} />
                  </motion.div>

                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border-2 border-ink-900 bg-surface px-3 py-1.5 text-xs font-extrabold sm:left-5 sm:top-5">
                    <Icon name="pin" className="size-4" />
                    {scene.location}
                  </div>

                  <div className="on-dark absolute right-3 top-3 rounded-full bg-hud px-3 py-1.5 text-xs font-extrabold text-ink-0 sm:right-5 sm:top-5">
                    Misi {sceneIndex + 1} / {scenes.length}
                  </div>
                </section>

                {/* Dialog */}
                <section
                  aria-label="Dialog"
                  className="relative z-10 mx-2 -mt-10 rounded-3xl border-2 border-ink-900 bg-surface p-5 pt-7 shadow-[0_5px_0_0_var(--color-ink-900)] sm:mx-8 sm:p-7 sm:pt-8"
                >
                  <span className="absolute -top-4 left-5 rounded-full border-2 border-ink-900 bg-primary px-4 py-1 text-sm font-extrabold text-primary-foreground">
                    {scene.speaker}
                  </span>
                  <p className="text-base leading-7 text-pretty sm:text-lg sm:leading-8">
                    {scene.dialogue}
                  </p>
                </section>

                {/* Pilihan */}
                <section aria-labelledby="question-title" className="mt-7">
                  <p className="text-xs font-extrabold tracking-[.18em] text-primary-700">
                    MISI {String(sceneIndex + 1).padStart(2, "0")} · {scene.topic.toUpperCase()}
                  </p>
                  <h2
                    id="question-title"
                    className="mt-1 text-xl font-black text-balance sm:text-2xl"
                  >
                    {scene.question}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Pilih satu jawaban yang menurutmu paling tepat.
                    <span className="hidden sm:inline"> Pintasan: tekan A, B, atau C.</span>
                  </p>

                  <div className="mt-4 grid gap-3">
                    {scene.choices.map((choice, index) => {
                      const isSelected = selectedChoice?.id === choice.id;
                      const isBest = choice.id === bestChoice.id;
                      const revealBest = Boolean(selectedChoice) && !isSelected && isBest;
                      const outcome = outcomeOf(choice);

                      let state =
                        "border-border-strong bg-surface shadow-[0_3px_0_0_var(--color-ink-200)] hover:border-primary-600 hover:bg-primary-50 active:translate-y-0.5 active:shadow-none";
                      if (isSelected) state = outcomeStyle[outcome].choice;
                      else if (revealBest) state = outcomeStyle.best.choice;
                      else if (selectedChoice) state = "border-border bg-background opacity-70";

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={Boolean(selectedChoice)}
                          onClick={() => chooseAnswer(choice)}
                          className={`flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all duration-150 disabled:cursor-default ${state}`}
                        >
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink-900 text-sm font-black ${
                              isSelected
                                ? outcomeStyle[outcome].badge
                                : revealBest
                                  ? outcomeStyle.best.badge
                                  : "bg-surface-muted text-foreground"
                            }`}
                          >
                            {isSelected ? (
                              <Icon name={outcomeStyle[outcome].icon} className="size-5" />
                            ) : revealBest ? (
                              <Icon name="check" className="size-5" />
                            ) : (
                              String.fromCharCode(65 + index)
                            )}
                          </span>

                          <span className="flex-1 pt-1 text-sm font-semibold leading-6 sm:text-base">
                            {choice.text}
                            {isSelected && (
                              <span className="mt-1 block text-xs font-extrabold text-ink-900">
                                Pilihanmu · {outcomeStyle[outcome].label}
                              </span>
                            )}
                            {revealBest && (
                              <span className="mt-1 block text-xs font-extrabold text-primary-900">
                                Jawaban terbaik
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Feedback */}
                <div aria-live="polite">
                  <AnimatePresence>
                    {selectedChoice && selectedOutcome && (
                      <motion.section
                        key="feedback"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, ease: easing }}
                        className={`mt-6 rounded-3xl border-2 p-5 sm:p-6 ${outcomeStyle[selectedOutcome].panel}`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl border-2 border-ink-900 ${outcomeStyle[selectedOutcome].badge}`}
                          >
                            <Icon name={outcomeStyle[selectedOutcome].icon} className="size-6" />
                          </span>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-extrabold tracking-wide ${outcomeStyle[selectedOutcome].title}`}
                            >
                              {outcomeStyle[selectedOutcome].label.toUpperCase()}
                            </p>
                            <h3
                              className={`mt-0.5 text-lg font-black ${outcomeStyle[selectedOutcome].title}`}
                            >
                              {selectedChoice.feedback}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-ink-900 sm:text-base sm:leading-7">
                              {selectedChoice.explanation}
                            </p>

                            {selectedOutcome !== "best" && (
                              <p className="mt-3 rounded-xl bg-surface/80 p-3 text-sm leading-6 text-ink-900">
                                <strong>Jawaban terbaik:</strong> {bestChoice.text}
                              </p>
                            )}

                            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm font-extrabold text-ink-900">
                              <Icon name="star" className="size-4 fill-accent-300" />+
                              {selectedChoice.points} poin
                            </p>
                          </div>
                        </div>

                        <button
                          ref={continueRef}
                          type="button"
                          onClick={continueStory}
                          className={`${buttonPrimary} mt-6 w-full`}
                        >
                          {sceneIndex === scenes.length - 1
                            ? "Lihat Hasil Chapter"
                            : "Lanjutkan Cerita"}
                          <Icon name="arrow" />
                        </button>
                      </motion.section>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              /* ---------------------------------------------------- */
              /* Hasil chapter                                          */
              /* ---------------------------------------------------- */
              <motion.section
                key="chapter-result"
                aria-labelledby="result-title"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, ease: easing }}
                className="mx-auto max-w-3xl"
              >
                <div className="overflow-hidden rounded-3xl border-2 border-ink-900 bg-surface shadow-[0_8px_0_0_var(--color-ink-900)]">
                  <div
                    className={`relative px-6 py-9 text-center sm:px-10 ${
                      isPositive
                        ? "bg-linear-to-br from-primary-50 to-secondary-100"
                        : "bg-linear-to-br from-secondary-50 to-secondary-100"
                    }`}
                  >
                    <span
                      className={`mx-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold tracking-wide ${
                        isPositive
                          ? "bg-primary-100 text-primary-900"
                          : "bg-secondary-100 text-secondary-900"
                      }`}
                    >
                      <Icon name={isPositive ? "trophy" : "sprout"} className="size-4" />
                      {isPositive ? "ENDING POSITIF" : "ENDING PEMBELAJARAN"}
                    </span>

                    <ScoreRing
                      percent={percent}
                      tone={isPositive ? "success" : "info"}
                      className="mx-auto mt-5 size-36 sm:size-40"
                    />

                    <p className="mt-4 text-xs font-extrabold tracking-[.2em] text-muted-foreground">
                      CHAPTER 01 SELESAI · {score} DARI {MAX_SCORE} POIN
                    </p>

                    <h1
                      id="result-title"
                      className="mt-2 text-3xl font-black tracking-tight text-balance sm:text-4xl"
                    >
                      {isPositive ? "Pahlawan Pencegahan!" : "Agen Pembelajar!"}
                    </h1>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-800 sm:text-base sm:leading-7">
                      {isPositive
                        ? "Kamu menunjukkan pemahaman yang baik tentang kebiasaan pencegahan TBC. Pertahankan kepedulianmu!"
                        : "Setiap pilihan adalah kesempatan untuk belajar. Pahami kembali feedback dan coba lagi untuk meningkatkan skor."}
                    </p>

                    <div className="mx-auto mt-4 h-40 w-28 sm:hidden" aria-hidden="true">
                      <PakBudi mood={mood} />
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-8">
                    <div>
                      <h2 className="font-black">Ringkasan misimu</h2>
                      <ul className="mt-3 grid gap-2.5">
                        {scenes.map((item, index) => {
                          const answer = answers[index];
                          if (!answer) return null;
                          const outcome = outcomeOf(answer);
                          return (
                            <li
                              key={item.topic}
                              className="rounded-2xl border border-border bg-background p-3.5"
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink-900 ${outcomeStyle[outcome].badge}`}
                                >
                                  <Icon name={outcomeStyle[outcome].icon} className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-extrabold">{item.topic}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {outcomeStyle[outcome].label}
                                  </p>
                                </div>
                                <span className="font-mono text-sm font-black">
                                  +{answer.points}
                                </span>
                              </div>
                              {outcome !== "best" && (
                                <p className="mt-2 border-t border-border pt-2 text-xs leading-5 text-muted-foreground">
                                  <strong className="text-foreground">Pelajari lagi:</strong>{" "}
                                  {bestOf(item).text}
                                </p>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <p className="rounded-2xl bg-secondary-50 p-4 text-xs leading-5 text-secondary-900">
                      Skor menunjukkan hasil pilihanmu dalam permainan, bukan penilaian medis atau
                      status kesehatan seseorang. Materi ini tidak menggantikan pemeriksaan tenaga
                      kesehatan. Jika batuk tidak kunjung reda, periksakan ke fasilitas kesehatan.
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <button type="button" onClick={restartChapter} className={buttonPrimary}>
                        <Icon name="refresh" />
                        Mainkan Ulang
                      </button>
                      <button type="button" onClick={onExit} className={buttonSecondary}>
                        <Icon name="home" />
                        Menu Utama
                      </button>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* ---------------------------------------------------------- */}
        {/* Konfirmasi keluar                                           */}
        {/* ---------------------------------------------------------- */}
        <AnimatePresence>
          {confirmExit && (
            <motion.div
              key="confirm-overlay"
              className="on-dark fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-sm sm:items-center sm:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setConfirmExit(false);
              }}
            >
              <motion.div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={confirmTitleId}
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.25, ease: easing }}
                className="w-full max-w-md rounded-t-3xl border-2 border-ink-900 bg-surface p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-foreground shadow-2xl sm:rounded-3xl sm:p-8"
              >
                <h2 id={confirmTitleId} className="text-xl font-black">
                  Keluar dari permainan?
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Progres chapter ini belum tersimpan. Jika keluar sekarang, kamu harus mengulang
                  dari awal.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <button
                    ref={stayRef}
                    type="button"
                    onClick={() => setConfirmExit(false)}
                    className={buttonPrimary}
                  >
                    Lanjut Bermain
                  </button>
                  <button
                    ref={leaveRef}
                    type="button"
                    onClick={() => {
                      setConfirmExit(false);
                      onExit();
                    }}
                    className={buttonSecondary}
                  >
                    Keluar
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
