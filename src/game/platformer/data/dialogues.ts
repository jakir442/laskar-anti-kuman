import type { BossId, DialogueLine, LevelId, SpeakerId } from "../types";

const j = (text: string): DialogueLine => ({ speaker: "jakir", text });
const g = (text: string): DialogueLine => ({ speaker: "guardian", text });
const b = (speaker: BossId, text: string): DialogueLine => ({ speaker, text });

export const SPEAKERS: Record<SpeakerId, { name: string; portrait: string }> = {
  guardian: { name: "Guardian", portrait: "/assets/game/platformer/portrait-guardian.png" },
  jakir: { name: "JAKIR", portrait: "/assets/game/platformer/portrait-jakir.png" },
  aerovex: { name: "AEROVEX", portrait: "/assets/game/platformer/portrait-aerovex.png" },
  crowdex: { name: "CROWDEX", portrait: "/assets/game/platformer/portrait-crowdex.png" },
  stigmax: { name: "STIGMAX", portrait: "/assets/game/platformer/portrait-stigmax.png" },
};

export const DIALOGUES: Record<string, DialogueLine[]> = {
  "l1-intro": [
    j("Guardian, sensor mendeteksi udara pengap di depan. Perhatikan lingkungan dan jangan terburu-buru."),
    g("Siap. Blaster dan pedang energi sudah aktif."),
    j("Kuman di sini mewakili risiko penularan, bukan orang yang sakit. Ingat itu."),
  ],
  "l1-sword": [j("Coba pedangmu. Tebasan lebih kuat dari blaster dan bisa menghancurkan proyektil.")],
  "l1-hazard": [j("Kabut itu zona udara pengap. Lompati. Di dunia nyata, buka jendela agar udara bertukar.")],
  "l1-wall": [j("Ada sesuatu di atas sana. Tempel ke dinding lalu lompat lagi.")],
  "l1-preboss": [j("Penjaga area ini ada di depan. Pedang adalah kelemahannya, kalau kamu berani mendekat.")],
  "l2-intro": [
    j("Ruang bersama yang padat. Udara yang tidak bertukar membuat risiko paparan naik."),
    g("Kalau begitu, kita jaga alirannya dan tetap waspada."),
  ],
  "l2-mover": [j("Pijakan bergerak. Tunggu waktunya, baru melompat.")],
  "l2-preboss": [j("Mesin itu memicu paparan di seluruh distrik. Semburan Aero Burst bisa mengganggu intinya.")],
  "l3-intro": [
    j("Fasilitas kesehatan. Orang datang ke sini untuk diperiksa dan dibantu."),
    j("Ada sinyal yang menyebar rasa takut. Jangan biarkan orang ragu mencari pertolongan."),
  ],
  "l3-secret": [j("Pengamatan bagus. Ada ruang arsip tersembunyi di balik dinding itu.")],
  "l3-preboss": [j("Ia memakai ilusi. Cari yang asli. Gelombang Pulse akan sangat berguna.")],
};

export const BOSS_INTRO: Record<BossId, DialogueLine[]> = {
  aerovex: [b("aerovex", "Jendela ditutup, udara diam. Di sini aku berkuasa!"), j("Kalau begitu, kami akan membuka jalannya.")],
  crowdex: [b("crowdex", "Makin sesak, makin kuat mesinku!"), g("Kami tidak akan membiarkanmu mengabaikan keselamatan warga.")],
  stigmax: [
    b("stigmax", "Sembunyikan batukmu. Jangan periksa. Orang akan menjauhimu..."),
    g("Itu bohong. Memeriksakan diri adalah langkah berani."),
    j("Lawan ketakutannya, Guardian. Aku di belakangmu."),
  ],
};

export const BOSS_PHASE: Record<BossId, DialogueLine[]> = {
  aerovex: [j("Polanya berubah! Perhatikan tanda jatuh dari atas.")],
  crowdex: [j("Ia akan menerjang! Naik ke pijakan atau dash menembusnya.")],
  stigmax: [j("Ilusinya makin liar. Tetap tenang dan baca tanda serangannya.")],
};

export const BOSS_OUTRO: Record<BossId, DialogueLine[]> = {
  aerovex: [
    b("aerovex", "Udaranya... mengalir lagi..."),
    j("Ventilasi dan sirkulasi udara yang baik membantu mengurangi risiko penularan TBC."),
    j("Sistem senjata baru teridentifikasi: AERO BURST. Lanjut ke distrik."),
  ],
  crowdex: [
    b("crowdex", "Kapasitas... berlebih..."),
    j("Etika batuk, masker sesuai situasi, dan udara yang bertukar. Semuanya saling melengkapi."),
    j("PULSE WAVE kini milikmu. Fasilitas kesehatan menunggu."),
  ],
  stigmax: [
    b("stigmax", "Kalau mereka saling mendukung... aku tak punya tempat..."),
    j("TBC dapat diperiksa dan diobati. Pengobatan dijalani sampai selesai sesuai anjuran tenaga kesehatan."),
    g("Dan tidak seorang pun perlu menjalaninya sendirian."),
    j("HOPE BEAM terbuka. Kerja bagus, Guardian. Misi utama selesai."),
  ],
};

export const KNOWLEDGE: Record<string, { title: string; text: string }> = {
  ventilasi: { title: "Ventilasi", text: "Aliran udara yang baik membantu mengurangi risiko penularan TBC, tetapi bukan jaminan tunggal." },
  batuk: { title: "Etika batuk", text: "Tutup mulut dan hidung saat batuk atau bersin, lalu cuci tangan." },
  masker: { title: "Masker", text: "Gunakan masker sesuai situasi dan anjuran tenaga kesehatan." },
  periksa: { title: "Pemeriksaan", text: "Batuk berkepanjangan perlu diperiksakan. Hanya tenaga kesehatan yang dapat menegakkan diagnosis." },
  obat: { title: "Pengobatan", text: "TBC dapat diobati. Obat diminum sampai tuntas sesuai arahan tenaga kesehatan." },
  stigma: { title: "Tanpa stigma", text: "Orang dengan TBC membutuhkan dukungan, bukan ejekan atau dijauhi." },
};

export const LEVEL_END_NOTE: Record<LevelId, string> = {
  ventilation: "Buka jendela dan jaga udara bertukar.",
  district: "Lindungi diri dan orang lain dengan beberapa kebiasaan sekaligus.",
  medical: "Periksa, obati sampai tuntas, dan saling mendukung.",
};
