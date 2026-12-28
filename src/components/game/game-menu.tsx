"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react";

type InfoPanel = "how-to-play" | "about-tb" | "intro";

type IconName =
  | "search"
  | "bulb"
  | "trophy"
  | "play"
  | "arrow"
  | "close"
  | "gamepad"
  | "star"
  | "home"
  | "school"
  | "clinic"
  | "book"
  | "jump";

const steps: { number: string; title: string; description: string; icon: IconName }[] = [
  {
    number: "01",
    title: "Amati situasi",
    description: "Kenali situasi sehari-hari yang berhubungan dengan kesehatan.",
    icon: "search",
  },
  {
    number: "02",
    title: "Pilih tindakan",
    description: "Tentukan tindakan pencegahan yang paling tepat.",
    icon: "bulb",
  },
  {
    number: "03",
    title: "Jadi pahlawan",
    description: "Kumpulkan skor dan selesaikan semua tantangan.",
    icon: "trophy",
  },
];

const chapters: {
  label: string;
  title: string;
  description: string;
  icon: IconName;
  wall: string;
  floor: string;
}[] = [
  {
    label: "Bab 1",
    title: "Rumah Pak Budi",
    description: "Mulai dari lingkungan rumah, ventilasi, dan kebiasaan sehat.",
    icon: "home",
    wall: "bg-accent-100",
    floor: "bg-primary-100",
  },
  {
    label: "Bab 2",
    title: "Kelas",
    description: "Belajar bersama teman dan ambil keputusan yang tepat.",
    icon: "school",
    wall: "bg-secondary-100",
    floor: "bg-ink-200",
  },
  {
    label: "Bab 3",
    title: "Ruang Tunggu Klinik",
    description: "Pahami pentingnya pemeriksaan dan dukungan untuk pasien.",
    icon: "clinic",
    wall: "bg-primary-50",
    floor: "bg-ink-100",
  },
];

const stats = [
  { value: "3", label: "Mode permainan" },
  { value: "3", label: "Bab cerita" },
  { value: "100%", label: "Semangat sehat" },
];

const easing = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easing, delay },
  }),
};

const buttonBase =
  "inline-flex min-h-12 select-none items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-extrabold transition-all duration-150 focus-visible:outline-offset-4";

const buttonPrimary = `${buttonBase} bg-primary text-primary-foreground shadow-[0_5px_0_0_var(--color-primary-700)] hover:bg-primary-hover active:translate-y-[3px] active:bg-primary-pressed active:shadow-[0_2px_0_0_var(--color-primary-700)]`;

const buttonSecondary = `${buttonBase} border-2 border-secondary-strong bg-surface text-secondary-strong shadow-[0_4px_0_0_var(--color-secondary-300)] hover:bg-secondary-100 active:translate-y-[2px] active:bg-secondary-300 active:text-secondary-900 active:shadow-[0_2px_0_0_var(--color-secondary-300)]`;

const iconPaths: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.5-4.5" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 21h8M12 17v4" />
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
    </>
  ),
  play: <path d="M7 4.5v15l12-7.5-12-7.5Z" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  gamepad: (
    <>
      <path d="M6 12h4M8 10v4M15 13h.01M18 11h.01" />
      <path d="M17.3 5H6.7a4 4 0 0 0-3.9 3.2l-1.5 7A2.5 2.5 0 0 0 5.7 17l2.3-3h8l2.3 3a2.5 2.5 0 0 0 4.4-2l-1.5-7A4 4 0 0 0 17.3 5Z" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />,
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M10 20v-5h4v5" />
    </>
  ),
  school: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" />
      <path d="M8 7h7M8 11h7" />
    </>
  ),
  clinic: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
      <path d="M4 6h16M8 10h8M8 14h6" />
    </>
  ),
  jump: (
    <>
      <path d="m5 12 7-7 7 7" />
      <path d="M12 5v14M5 19h14" />
    </>
  ),
};

function Icon({ name, className = "size-6" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {iconPaths[name]}
    </svg>
  );
}

function LogoMark({ className = "size-11" }: { className?: string }) {
  return (
    <svg viewBox="140 146.5 232 232" aria-hidden="true" className={className}>
      <path
        d="M256 140 L361 176 V258 C361 320 320 362 256 385 C192 362 151 320 151 258 V176 Z"
        fill="#10B981"
        stroke="#0F172A"
        strokeWidth="17"
        strokeLinejoin="round"
      />
      <path
        d="M208 262 L242 296 L308 222"
        fill="none"
        stroke="#0F172A"
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GameIllustration() {
  return (
    <svg
      viewBox="0 0 440 340"
      role="img"
      aria-labelledby="illustration-title"
      className="h-auto w-full max-w-[440px]"
    >
      <title id="illustration-title">
        Ilustrasi kartun anak menjaga kesehatan bersama teman-temannya
      </title>

      <circle cx="350" cy="62" r="30" fill="var(--color-accent-300)" />

      <path
        d="M44 92c0-13 10-23 23-23 8 0 15 4 19 11 4-9 13-15 24-15 16 0 28 12 28 27H44Z"
        fill="var(--color-ink-0)"
        opacity=".9"
      />

      <path
        d="M20 247c50-69 100-69 154-14s100 51 145 5 83-45 101-23v96H20Z"
        fill="var(--color-primary-100)"
      />

      <path
        d="M20 278c61-45 112-26 161 1s102 18 143-12 77-27 96-10v48H20Z"
        fill="var(--color-secondary-100)"
      />

      <g transform="translate(32 125)">
        <rect width="100" height="64" rx="18" fill="var(--color-ink-0)" />
        <path
          d="M23 25h44M33 36h34M23 47h24"
          stroke="var(--color-secondary-500)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="m66 19 8 6-8 6"
          fill="none"
          stroke="var(--color-primary-600)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g transform="translate(151 48)">
        <path
          d="M39 143c-25 2-38 19-40 52l-4 63h121l-7-63c-2-33-17-50-41-52Z"
          fill="var(--color-secondary-500)"
        />
        <path d="m29 151 26 31 26-31-10-13H39Z" fill="var(--color-ink-0)" />
        <path d="M43 123v25c0 10 25 10 25 0v-25Z" fill="#E9AD83" />
        <ellipse cx="26" cy="91" rx="12" ry="17" fill="#F2BE96" />
        <ellipse cx="84" cy="91" rx="12" ry="17" fill="#F2BE96" />
        <rect x="24" y="49" width="62" height="82" rx="29" fill="#F2BE96" />
        <path
          d="M23 82c-8-28 6-49 30-50 24-2 39 12 37 38l-4 15-8-20c-14 3-26-2-36-11-3 12-9 20-19 28Z"
          fill="var(--color-ink-800)"
        />
        <ellipse cx="43" cy="91" rx="3.5" ry="5" fill="var(--color-ink-900)" />
        <ellipse cx="69" cy="91" rx="3.5" ry="5" fill="var(--color-ink-900)" />
        <circle cx="44" cy="89" r="1.2" fill="white" />
        <circle cx="70" cy="89" r="1.2" fill="white" />
        <path
          d="M46 108q10 10 20 0"
          fill="none"
          stroke="#9F4B42"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="32" cy="104" r="5" fill="#E99A8A" opacity=".65" />
        <circle cx="80" cy="104" r="5" fill="#E99A8A" opacity=".65" />
        <circle cx="82" cy="185" r="15" fill="var(--color-accent-300)" />
        <path
          d="m74 185 5 5 10-12"
          fill="none"
          stroke="var(--color-ink-900)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M0 187-15 155q-5-11 5-16 10-4 15 7l15 27" fill="#F2BE96" />
        <path d="M116 186 133 153q6-11 15-5 8 6 2 16l-17 31" fill="#F2BE96" />
        <path
          d="M27 257v30H8q-10 0-10 10h42v-40m31 0v30h19q10 0 10 10H57v-40"
          fill="var(--color-ink-800)"
        />
      </g>

      <g transform="translate(296 151) rotate(10)">
        <rect
          width="91"
          height="63"
          rx="20"
          fill="var(--color-secondary-100)"
          stroke="var(--color-secondary-600)"
          strokeWidth="3"
        />
        <path
          d="M5 17-9 17M5 46-9 46M86 17h13M86 46h13"
          stroke="var(--color-secondary-600)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M20 21h50M20 32h50M20 43h50"
          stroke="var(--color-secondary-500)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      <path
        d="m125 53 5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z"
        fill="var(--color-accent-500)"
      />
      <path d="m360 235 4 8 9 2-7 6 2 9-8-5-8 5 2-9-7-6 9-2Z" fill="var(--color-accent-500)" />
      <circle cx="120" cy="225" r="5" fill="var(--color-primary-500)" />
      <circle cx="329" cy="103" r="6" fill="var(--color-secondary-500)" />
    </svg>
  );
}

function FloatingStar({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.span
      aria-hidden="true"
      className={`pointer-events-none absolute select-none ${className}`}
      animate={{ y: [0, -10, 0], rotate: [0, 8, -8, 0], scale: [1, 1.08, 1] }}
      transition={{ duration: 4, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <Icon name="star" className="size-7 fill-current" />
    </motion.span>
  );
}

function ScoreChip({ className = "" }: { className?: string }) {
  const circumference = 2 * Math.PI * 18;

  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-2.5 rounded-2xl border-2 border-ink-900 bg-surface py-1.5 pl-1.5 pr-3.5 shadow-[0_3px_0_0_var(--color-ink-900)] ${className}`}
    >
      <svg viewBox="0 0 44 44" className="size-10">
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--color-ink-200)" strokeWidth="5" />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke="var(--color-primary-600)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.86} ${circumference}`}
          transform="rotate(-90 22 22)"
        />
        <text
          x="22"
          y="26"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill="var(--color-ink-900)"
        >
          86%
        </text>
      </svg>

      <span className="text-left leading-tight">
        <span className="block text-[11px] font-extrabold text-foreground">Skor</span>
        <span className="block text-[10px] text-muted-foreground">contoh tampilan</span>
      </span>
    </div>
  );
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      custom={delay}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </motion.div>
  );
}

type GameMenuProps = {
  onStartGame: () => void;
};

export default function GameMenu({ onStartGame }: GameMenuProps) {
  const [activePanel, setActivePanel] = useState<InfoPanel | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const isOpen = activePanel !== null;

  function openPanel(panel: InfoPanel, event: MouseEvent<HTMLElement>) {
    triggerRef.current = event.currentTarget;
    setActivePanel(panel);
  }

  function closePanel() {
    setActivePanel(null);
  }

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const trigger = triggerRef.current;

    function getFocusable(): HTMLElement[] {
      const node = dialogRef.current;
      if (!node) return [];

      return Array.from(
        node.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])'),
      ).filter((element) => !element.hasAttribute("disabled"));
    }

    getFocusable()[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActivePanel(null);
        return;
      }

      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [isOpen]);

  const panelTitle =
    activePanel === "how-to-play"
      ? "Cara Bermain"
      : activePanel === "about-tb"
        ? "Mengenal TBC"
        : "Pilih Mode Permainan";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh overflow-x-clip bg-background text-foreground">
        <a
          href="#konten"
          className="sr-only z-[60] rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Lewati ke konten utama
        </a>

        {/* Latar dekoratif */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0">
          <div className="absolute -left-24 -top-24 size-[22rem] rounded-full bg-primary-100 opacity-70 blur-3xl" />
          <div className="absolute -right-16 top-24 size-[20rem] rounded-full bg-secondary-100 opacity-80 blur-3xl" />
          <div
            className="absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
            style={{
              backgroundImage: "radial-gradient(var(--color-ink-300) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
        </div>

        {/* Navigasi */}
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-12">
            <Link
              href="/"
              aria-label="Laskar Anti Kuman, beranda"
              className="group flex items-center gap-3 rounded-xl"
            >
              <Image
                src="/logo/logo-horizontal.svg"
                alt="Laskar Anti Kuman"
                width={155}
                height={44}
                priority
              />
            </Link>

            <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={(event) => openPanel("how-to-play", event)}
                className="hidden min-h-11 rounded-xl px-3 text-sm font-bold text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground md:inline-flex md:items-center"
              >
                Cara Bermain
              </button>

              <a
                href="#mode-permainan"
                className="hidden min-h-11 rounded-xl px-3 text-sm font-bold text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground md:inline-flex md:items-center"
              >
                Mode Game
              </a>

              <a
                href="#bab"
                className="hidden min-h-11 rounded-xl px-3 text-sm font-bold text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground md:inline-flex md:items-center"
              >
                Bab Cerita
              </a>

              <button
                type="button"
                onClick={(event) => openPanel("about-tb", event)}
                className="min-h-11 rounded-xl px-3 text-sm font-bold text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                Tentang TBC
              </button>
            </nav>
          </div>
        </header>

        <main id="konten" className="relative z-10">
          {/* Hero */}
          <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:px-12 lg:pt-16">
            <div className="relative">
              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0}
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary-300 bg-primary-50 px-4 py-2 text-xs font-extrabold tracking-wide text-primary-900 sm:text-sm"
              >
                <Icon name="star" className="size-4 fill-accent-500 text-ink-900" />
                MISI SEHAT DIMULAI DI SINI
              </motion.p>

              <motion.h1
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.08}
                className="max-w-2xl text-balance text-[clamp(2.4rem,6.4vw,4.5rem)] font-black leading-[1.05] tracking-tight"
              >
                Jadi Pahlawan,
                <span className="mt-1 block text-primary-700">Cegah TBC!</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.16}
                className="mt-5 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8"
              >
                Petualangan seru untuk mengenal TBC, memilih kebiasaan sehat, dan melindungi diri
                serta orang-orang di sekitar kita. Pilih cara bermain yang paling kamu sukai!
              </motion.p>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.24}
                className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center"
              >
                <button
                  type="button"
                  onClick={(event) => openPanel("intro", event)}
                  className={`${buttonPrimary} w-full sm:w-auto sm:px-8`}
                >
                  Pilih Permainan
                  <Icon name="arrow" className="size-5" />
                </button>

                <button
                  type="button"
                  onClick={(event) => openPanel("how-to-play", event)}
                  className={`${buttonSecondary} w-full sm:w-auto`}
                >
                  <Icon name="play" className="size-4 fill-current" />
                  Cara Bermain
                </button>
              </motion.div>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.32}
                className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
              >
                Atau langsung main:
                <Link
                  href="/platformer"
                  className="inline-flex items-center gap-1.5 rounded-md font-bold text-interactive underline decoration-primary-300 decoration-2 underline-offset-4 transition-colors hover:text-interactive-hover"
                >
                  <Icon name="jump" className="size-4" />
                  Guardians of Health
                </Link>
              </motion.p>

              <motion.ul
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.4}
                aria-label="Ringkasan game"
                className="mt-8 grid max-w-md grid-cols-3 gap-3"
              >
                {stats.map((item) => (
                  <li
                    key={item.label}
                    className="rounded-2xl border border-border bg-surface px-3 py-3 text-center"
                  >
                    <span className="block text-lg font-black text-primary-700 sm:text-xl">
                      {item.value}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground sm:text-xs">
                      {item.label}
                    </span>
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Ilustrasi utama */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: easing }}
              className="relative mx-auto w-full max-w-xl"
            >
              <FloatingStar className="-left-2 top-16 text-accent-500" delay={0.3} />
              <FloatingStar className="-right-2 top-28 text-primary-500" delay={1.1} />
              <FloatingStar className="-bottom-2 right-14 text-secondary-500" delay={0.7} />

              <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink-900 bg-linear-to-br from-secondary-100 via-primary-50 to-primary-100 p-4 pb-24 shadow-[0_8px_0_0_var(--color-ink-900)] sm:rounded-[2.5rem] sm:p-8 sm:pb-28">
                <div className="on-dark absolute left-4 top-4 rounded-xl bg-hud px-3 py-2 text-xs font-extrabold text-ink-0 sm:left-6 sm:top-6">
                  MISI #01
                </div>

                <ScoreChip className="absolute right-4 top-4 sm:right-6 sm:top-6" />

                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="mx-auto mt-10 flex w-full justify-center sm:mt-8"
                >
                  <GameIllustration />
                </motion.div>

                <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-border bg-surface/95 p-3 shadow-lg backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-300 text-ink-900">
                    <Icon name="star" className="size-6 fill-current" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">Setiap pilihan berarti!</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                      Belajar pencegahan TBC melalui cerita dan permainan.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* Pilihan mode permainan */}
          <section id="mode-permainan" className="scroll-mt-24 border-y border-border bg-surface">
            <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
              <Reveal className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-extrabold tracking-[.2em] text-primary-700">
                  PILIH PETUALANGAN
                </p>
                <h2 className="mt-3 text-balance text-2xl font-black tracking-tight sm:text-4xl">
                  Tiga cara, satu misi
                </h2>
                <p className="mt-3 text-pretty leading-7 text-muted-foreground">
                  Pelajari pencegahan TBC melalui cerita interaktif, aksi arcade, atau petualangan
                  platformer.
                </p>
              </Reveal>

              <div className="mt-10 grid gap-5 lg:grid-cols-3">
                {/* Visual Novel */}
                <Reveal className="h-full">
                  <article className="group flex h-full flex-col rounded-3xl border-2 border-ink-900 bg-background p-6 shadow-[0_5px_0_0_var(--color-ink-900)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--color-ink-900)]">
                    <Image
                      src="/logo/games/story.svg"
                      alt="Logo Cerita Pilihan Sehat: buku terbuka dan balon dialog di dalam perisai"
                      width={320}
                      height={200}
                      className="h-auto w-full transition-transform duration-200 group-hover:scale-[1.03]"
                    />

                    <p className="mt-5 text-xs font-extrabold tracking-wide text-primary-700">
                      MODE 01
                    </p>
                    <h3 className="mt-1 text-xl font-black">Cerita Pilihan Sehat</h3>
                    <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                      Ikuti kisah sehari-hari, pilih tindakan yang tepat, dan pelajari dampak
                      keputusanmu terhadap kesehatan lingkungan.
                    </p>

                    <button
                      type="button"
                      onClick={onStartGame}
                      className={`${buttonPrimary} mt-6 w-full`}
                    >
                      <Icon name="play" className="size-5 fill-current" />
                      Mulai Cerita
                    </button>
                  </article>
                </Reveal>

                {/* Shooter */}
                <Reveal delay={0.08} className="h-full">
                  <article className="group flex h-full flex-col rounded-3xl border-2 border-secondary-strong bg-secondary-50 p-6 shadow-[0_5px_0_0_var(--color-secondary-strong)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--color-secondary-strong)]">
                    <Image
                      src="/logo/games/shooter.svg"
                      alt="Logo Misi Lawan Kuman: blaster energi dan target"
                      width={320}
                      height={200}
                      className="h-auto w-full transition-transform duration-200 group-hover:scale-[1.03]"
                    />

                    <p className="mt-5 text-xs font-extrabold tracking-wide text-secondary-900">
                      MODE 02
                    </p>
                    <h3 className="mt-1 text-xl font-black text-secondary-900">Misi Lawan Kuman</h3>
                    <p className="mt-3 flex-1 text-sm leading-6 text-secondary-900">
                      Mainkan mini-game aksi 2D, hindari bahaya, kumpulkan item, dan selesaikan
                      tantangan dengan refleksmu.
                    </p>

                    <Link href="/shooter" className={`${buttonSecondary} mt-6 w-full`}>
                      Mainkan Shooter
                      <Icon name="arrow" className="size-5" />
                    </Link>
                  </article>
                </Reveal>

                {/* Platformer */}
                <Reveal delay={0.16} className="h-full">
                  <article className="group flex h-full flex-col rounded-3xl border-2 border-ink-900 bg-background p-6 shadow-[0_5px_0_0_var(--color-ink-900)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--color-ink-900)]">
                    <Image
                      src="/logo/games/guardians.svg"
                      alt="Logo Guardians of Health: guardian dengan blaster dan pedang energi di depan gerbang"
                      width={320}
                      height={200}
                      className="h-auto w-full transition-transform duration-200 group-hover:scale-[1.03]"
                    />

                    <p className="mt-5 text-xs font-extrabold tracking-wide text-primary-700">
                      MODE 03
                    </p>
                    <h3 className="mt-1 text-xl font-black">Guardians of Health</h3>
                    <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                      Action platformer 3 level: tebas, tembak, kalahkan bos bersama JAKIR, dan
                      kumpulkan senjata baru sambil belajar mencegah TBC.
                    </p>

                    <Link href="/platformer" className={`${buttonPrimary} mt-6 w-full`}>
                      Mulai Petualangan
                      <Icon name="arrow" className="size-5" />
                    </Link>
                  </article>
                </Reveal>
              </div>
            </div>
          </section>

          {/* Cara bermain */}
          <section id="cara-bermain" className="scroll-mt-24">
            <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
              <Reveal className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-extrabold tracking-[.2em] text-primary-700">
                  PETUALANGANMU
                </p>
                <h2 className="mt-3 text-balance text-2xl font-black tracking-tight sm:text-4xl">
                  Tiga langkah menjadi pahlawan
                </h2>
                <p className="mt-3 text-pretty leading-7 text-muted-foreground">
                  Amati lingkungan, pelajari pilihan yang tepat, dan terapkan kebiasaan sehat dalam
                  kehidupan sehari-hari.
                </p>
              </Reveal>

              <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
                {steps.map((item, index) => (
                  <li key={item.number}>
                    <Reveal delay={index * 0.08} className="h-full">
                      <article className="group h-full rounded-3xl border border-border bg-background p-6 transition-all duration-200 hover:-translate-y-1.5 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-900/10">
                        <div className="flex items-center justify-between">
                          <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-ink-900 bg-primary-100 text-primary-900 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105">
                            <Icon name={item.icon} className="size-7" />
                          </span>
                          <span className="font-mono text-sm font-bold text-muted-foreground">
                            {item.number}
                          </span>
                        </div>

                        <h3 className="mt-5 text-lg font-extrabold">{item.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {item.description}
                        </p>
                      </article>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Bab cerita */}
          <section id="bab" className="scroll-mt-24 border-y border-border bg-surface">
            <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
              <Reveal className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-extrabold tracking-[.2em] text-secondary-strong">
                  ALUR CERITA
                </p>
                <h2 className="mt-3 text-balance text-2xl font-black tracking-tight sm:text-4xl">
                  Tiga tempat, satu misi
                </h2>
                <p className="mt-3 text-pretty leading-7 text-muted-foreground">
                  Setiap bab punya suasana sendiri, tetapi tujuannya sama: memilih tindakan
                  pencegahan yang tepat.
                </p>
              </Reveal>

              <div className="mt-10 grid gap-5 md:grid-cols-3">
                {chapters.map((chapter, index) => (
                  <Reveal key={chapter.title} delay={index * 0.08} className="h-full">
                    <article className="group h-full overflow-hidden rounded-3xl border-2 border-ink-900 bg-surface shadow-[0_5px_0_0_var(--color-ink-900)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--color-ink-900)]">
                      <div className={`relative h-32 ${chapter.wall}`}>
                        <div className={`absolute inset-x-0 bottom-0 h-10 ${chapter.floor}`} />
                        <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-[55%] items-center justify-center rounded-2xl border-2 border-ink-900 bg-surface text-ink-900 transition-transform duration-200 group-hover:scale-110">
                          <Icon name={chapter.icon} className="size-8" />
                        </span>
                      </div>

                      <div className="p-5">
                        <p className="text-xs font-extrabold tracking-wide text-primary-700">
                          {chapter.label.toUpperCase()}
                        </p>
                        <h3 className="mt-1 text-lg font-extrabold">{chapter.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {chapter.description}
                        </p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Edukasi TBC */}
          <section id="tentang" className="scroll-mt-24 px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
            <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-2">
              <Reveal>
                <div className="flex h-full flex-col justify-between gap-6 rounded-3xl border-2 border-secondary-strong bg-secondary-50 p-6 sm:p-8">
                  <div>
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary-strong text-ink-0">
                      <Icon name="gamepad" className="size-6" />
                    </span>
                    <h2 className="mt-5 text-xl font-black text-secondary-900 sm:text-2xl">
                      Misi Lawan Kuman
                    </h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-secondary-900">
                      Mini-game aksi 2D untuk menguji refleks dan mengenalkan kebiasaan sehat. Kuman
                      dalam permainan merupakan metafora risiko, bukan gambaran pasien TBC.
                    </p>
                  </div>

                  <Link href="/shooter" className={`${buttonSecondary} w-full sm:w-fit`}>
                    Mainkan Shooter
                    <Icon name="arrow" className="size-5" />
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="on-dark flex h-full flex-col justify-between gap-6 rounded-3xl bg-ink-900 p-6 text-ink-0 sm:p-8">
                  <div>
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                      <Icon name="clinic" className="size-6" />
                    </span>
                    <h2 className="mt-5 text-xl font-black sm:text-2xl">Kenali TBC lebih dekat</h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-ink-300">
                      Pahami gejala, cara penularan, dan langkah pencegahannya tanpa memberikan
                      stigma kepada orang yang sedang sakit.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(event) => openPanel("about-tb", event)}
                    className={`${buttonPrimary} w-full sm:w-fit`}
                  >
                    Tentang TBC
                    <Icon name="arrow" className="size-5" />
                  </button>
                </div>
              </Reveal>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-border bg-background px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8 text-center text-xs leading-6 text-muted-foreground sm:px-8">
          <div className="mx-auto flex max-w-xl flex-col items-center">
            <LogoMark className="size-9" />
            <p className="mt-2 font-extrabold text-foreground">Laskar Anti Kuman</p>
            <p className="mt-1">Game edukasi pencegahan TBC · Belajar, peduli, dan bertindak.</p>
            <p className="mt-2">Materi edukasi tidak menggantikan pemeriksaan tenaga kesehatan.</p>
          </div>
        </footer>

        {/* Dialog */}
        <AnimatePresence>
          {activePanel && (
            <motion.div
              key="dialog-overlay"
              className="on-dark fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-sm sm:items-center sm:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closePanel();
              }}
            >
              <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.98 }}
                transition={{ duration: 0.28, ease: easing }}
                className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-2 border-ink-900 bg-surface p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-foreground shadow-2xl sm:rounded-3xl sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-extrabold tracking-[.18em] text-primary-700">
                      LASKAR ANTI KUMAN
                    </p>
                    <h2 id={titleId} className="mt-2 text-2xl font-black">
                      {panelTitle}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={closePanel}
                    aria-label="Tutup dialog"
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-border-strong text-ink-900 transition-colors hover:bg-surface-muted"
                  >
                    <Icon name="close" className="size-5" />
                  </button>
                </div>

                <div className="mt-6">
                  {activePanel === "how-to-play" && (
                    <div className="space-y-4">
                      {steps.map((item) => (
                        <div key={item.number} className="flex gap-3">
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-ink-900 bg-primary-100 text-primary-900">
                            <Icon name={item.icon} className="size-5" />
                          </span>

                          <div>
                            <h3 className="font-bold">{item.title}</h3>
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ))}

                      <div className="rounded-2xl bg-primary-50 p-4 text-sm leading-6 text-primary-900">
                        <p className="font-extrabold">Pilih kontrol sesuai permainan</p>
                        <ul className="mt-2 list-inside list-disc space-y-1">
                          <li>Visual Novel: baca cerita dan pilih jawaban.</li>
                          <li>Shooter: gunakan kontrol yang tersedia pada layar game.</li>
                          <li>Guardians of Health: bergerak, melompat, menembak, menebas, dan dash.</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {activePanel === "about-tb" && (
                    <div className="space-y-4 text-sm leading-7 text-muted-foreground">
                      <p>
                        <strong className="text-foreground">Tuberkulosis (TBC)</strong> adalah
                        penyakit menular yang disebabkan oleh bakteri Mycobacterium tuberculosis.
                        TBC paling sering menyerang paru-paru.
                      </p>

                      <p>
                        TBC dapat menular melalui udara ketika seseorang dengan TBC paru yang
                        menular mengeluarkan partikel berisi bakteri, misalnya saat batuk.
                      </p>

                      <div className="rounded-2xl bg-primary-50 p-4 text-primary-900">
                        <p className="font-extrabold">Langkah pencegahan</p>
                        <ul className="mt-2 list-inside list-disc space-y-1">
                          <li>Pastikan ruangan memiliki ventilasi yang baik.</li>
                          <li>Terapkan etika batuk dan gunakan masker sesuai situasi.</li>
                          <li>Periksakan diri jika mengalami gejala yang mengarah ke TBC.</li>
                          <li>Dukung orang yang sedang menjalani pengobatan.</li>
                        </ul>
                      </div>

                      <p>
                        Gejala saja tidak cukup untuk memastikan TBC. Diagnosis perlu dilakukan oleh
                        tenaga kesehatan.
                      </p>
                    </div>
                  )}

                  {activePanel === "intro" && (
                    <div className="space-y-4">
                      <p className="text-sm leading-6 text-muted-foreground">
                        Pilih mode permainan yang ingin kamu mainkan. Setiap mode menawarkan cara
                        belajar yang berbeda.
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          closePanel();
                          onStartGame();
                        }}
                        className="flex w-full items-center gap-4 rounded-2xl border-2 border-ink-900 bg-primary-50 p-4 text-left transition-colors hover:bg-primary-100"
                      >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-ink-900 bg-primary-100 text-primary-900">
                          <Icon name="book" className="size-6" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block font-extrabold">Cerita Pilihan Sehat</span>
                          <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                            Ikuti cerita dan pilih tindakan pencegahan.
                          </span>
                        </span>

                        <Icon name="arrow" className="size-5 shrink-0" />
                      </button>

                      <Link
                        href="/shooter"
                        onClick={closePanel}
                        className="flex items-center gap-4 rounded-2xl border border-border p-4 transition-colors hover:bg-surface-muted"
                      >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-strong">
                          <Icon name="gamepad" className="size-6" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block font-extrabold">Misi Lawan Kuman</span>
                          <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                            Tantangan aksi arcade 2D.
                          </span>
                        </span>

                        <Icon name="arrow" className="size-5 shrink-0" />
                      </Link>

                      <Link
                        href="/platformer"
                        onClick={closePanel}
                        className="flex items-center gap-4 rounded-2xl border border-border p-4 transition-colors hover:bg-surface-muted"
                      >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-ink-900">
                          <Icon name="jump" className="size-6" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block font-extrabold">Guardians of Health</span>
                          <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                            Kalahkan bos, rebut senjata, dan kumpulkan pengetahuan.
                          </span>
                        </span>

                        <Icon name="arrow" className="size-5 shrink-0" />
                      </Link>
                    </div>
                  )}
                </div>

                {activePanel !== "intro" && (
                  <button
                    type="button"
                    onClick={closePanel}
                    className={`${buttonPrimary} mt-7 w-full`}
                  >
                    Mengerti
                  </button>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
