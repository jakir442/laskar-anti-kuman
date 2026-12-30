import type { BossId, DialogueLine, LevelId, SpeakerId } from "../types";

const j = (text: string): DialogueLine => ({ speaker: "jakir", text });
const g = (text: string): DialogueLine => ({ speaker: "guardian", text });
const b = (speaker: BossId, text: string): DialogueLine => ({ speaker, text });
const portrait = (id: SpeakerId) => `/assets/game/platformer/portrait-${id}.png`;
const speaker = (id: SpeakerId, name: string) => ({ name, portrait: portrait(id) });

export const SPEAKERS: Record<SpeakerId, { name: string; portrait: string }> = {
  guardian: speaker("guardian", "Guardian"), jakir: speaker("jakir", "JAKIR"),
  aerovex: speaker("aerovex", "AEROVEX"), crowdex: speaker("crowdex", "CROWDEX"), stigmax: speaker("stigmax", "STIGMAX"),
  pyroclast: speaker("pyroclast", "PYROCLAST"), cryovant: speaker("cryovant", "CRYOVANT"), voltarix: speaker("voltarix", "VOLTARIX"),
  tremorax: speaker("tremorax", "TREMORAX"), toximor: speaker("toximor", "TOXIMOR"), nebulord: speaker("nebulord", "NEBULORD"),
  omega: speaker("omega", "OMEGA KUMAN"),
};

export const DIALOGUES: Record<string, DialogueLine[]> = {
  "ventilation-intro": [j("Guardian, udara di menara ini terjebak. Kita buka jalannya."), g("Blaster dan pedang siap."), j("Kuman di sini metafora risiko, bukan orang yang sakit."), j("Tekan lompat sekali lagi di udara untuk lompatan kedua.")],
  "district-intro": [j("Distrik padat. Drone dan mesin angkat ada di mana-mana. Jaga ritmemu.")],
  "medical-intro": [j("Laboratorium mikroba fiktif. Sinyal ketakutan berasal dari sini.")],
  "foundry-intro": [j("Pabrik energi. Lantainya bergerak dan apinya berkala. Baca polanya dulu.")],
  "cryo-intro": [j("Dingin sekali. Lantai es membuatmu meluncur, jadi berhenti lebih awal.")],
  "power-intro": [j("Pembangkit ini berdenyut. Pijakannya menyala bergantian.")],
  "mine-intro": [j("Tambang tua. Kalau dengar gemuruh, jangan diam di bawahnya.")],
  "waste-intro": [j("Zona limbah. Kabutnya datang bergelombang, tunggu lalu maju.")],
  "orbital-intro": [j("Stasiun orbital. Gravitasi di sini tidak bisa dipercaya.")],
  "core-intro": [j("Ini bentengnya. Semua yang kamu pelajari akan diuji."), g("Kita selesaikan bersama.")],
  "tip-sword": [j("Tebasan pedang bisa menghancurkan peluru. Serang juga mengisi Overdrive.")],
  "tip-jet": [j("Tanda kuning berarti semburan akan aktif. Tunggu, lalu lewat.")],
  "tip-wind": [j("Angin mendorongmu. Dash bisa melawannya.")],
  "tip-drone": [j("Drone menembak dari atas. Lompat dan tebas, atau tembak saat mendekat.")],
  "tip-elite": [j("Penjaga elit. Jangan serbu, hindari terjangannya lalu balas.")],
  "tip-laser": [j("Pintu laser berdenyut. Dash tepat setelah padam.")],
  "tip-crumble": [j("Pijakan retak. Jangan berdiri terlalu lama.")],
  "tip-conveyor": [j("Ban berjalan. Arahnya bisa membantu atau menjebakmu.")],
  "tip-ice": [j("Es. Lepaskan arah lebih cepat agar tidak meluncur ke jurang.")],
  "tip-blink": [j("Pijakan berkedip sebelum hilang. Hitung iramanya.")],
  "tip-switch": [j("Sakelar tertutup di atas itu butuh Thunder Arc. Ingat tempatnya.")],
  "tip-rock": [j("Retakan di langit-langit. Lewati dengan cepat.")],
  "tip-gravity": [j("Gravitasi rendah. Lompatanmu lebih jauh, tapi turunnya lambat.")],
  "ventilation-preboss": [j("Penjaga menara di depan. Pedang adalah kelemahannya.")],
  "district-preboss": [j("Mesin itu memanggil drone. Aero Burst mengganggu intinya.")],
  "medical-preboss": [j("Ia memakai ilusi. Pulse Wave mengungkap yang asli.")],
  "foundry-preboss": [j("Panasnya gila. Bio Shield akan sangat membantu.")],
  "cryo-preboss": [j("Inti esnya rapuh terhadap panas. Inferno Drive.")],
  "power-preboss": [j("Bekukan sirkuitnya dengan Cryo Edge.")],
  "mine-preboss": [j("Ia bergerak di bawah tanah. Lihat tanda di lantai. Petir melemahkannya.")],
  "waste-preboss": [j("Cari ruang aman saat kabut naik. Titan Breaker menembus zirahnya.")],
  "orbital-preboss": [j("Penguasa orbit. Toxic Reaper mengacaukan perisainya.")],
  "core-preboss": [j("Omega Kuman. Tiga lapis pertahanan. Nebula Wings akan memberimu ruang.")],
  "secret-found": [j("Ada jalur tersembunyi di atas. Penasaran boleh, asal hati-hati.")],
  "siege-first": [j("Pintu terkunci! Bersihkan semua gelombang untuk membukanya.")],
  "low-health": [j("Nyawamu kritis! Mundur sebentar, baca serangannya.")],
};

export const BOSS_INTRO: Record<BossId, DialogueLine[]> = {
  aerovex: [b("aerovex", "Jendela ditutup, udara diam. Di sini aku berkuasa!"), j("Kalau begitu kami buka.")],
  crowdex: [b("crowdex", "Makin sesak, makin kuat mesinku!"), g("Keselamatan warga tidak bisa diabaikan.")],
  stigmax: [b("stigmax", "Sembunyikan batukmu. Orang akan menjauhimu..."), g("Itu bohong. Memeriksakan diri adalah langkah berani.")],
  pyroclast: [b("pyroclast", "Tungkuku tidak pernah padam!"), j("Semua mesin punya jeda. Cari jedanya.")],
  cryovant: [b("cryovant", "Diam. Membeku. Menyerahlah."), g("Aku masih bergerak.")],
  voltarix: [b("voltarix", "Seluruh sirkuit menuruti perintahku!"), j("Perhatikan lantainya, bukan cuma dia.")],
  tremorax: [b("tremorax", "GRRAAH! Tanah ini milikku!"), j("Kalau ia menghilang, lihat ke bawah.")],
  toximor: [b("toximor", "Hirup kabutku, pahlawan."), g("Tidak hari ini.")],
  nebulord: [b("nebulord", "Di orbitku, kalian hanya debu."), j("Debu yang keras kepala.")],
  omega: [b("omega", "Semua penjagaku jatuh. Kalian akan menghadapi semuanya sekaligus!"), j("Guardian, ini saatnya."), g("Untuk semua orang yang saling menjaga.")],
};

export const BOSS_PHASE: Record<BossId, DialogueLine[]> = {
  aerovex: [j("Ia mulai menyedot udara! Lari menjauh.")],
  crowdex: [j("Ia akan menerjang. Naik ke pijakan atau dash.")],
  stigmax: [j("Ilusinya makin liar. Tetap tenang.")],
  pyroclast: [j("Lantainya akan jadi lava. Naik!")],
  cryovant: [j("Badai beku! Tanda biru memperlambatmu.")],
  voltarix: [j("Sinar penuh! Lompati yang rendah, tetap di tanah saat tinggi.")],
  tremorax: [j("Ia menggali lebih cepat. Jangan berhenti.")],
  toximor: [j("Kabutnya menebal. Cari lingkaran hijau.")],
  nebulord: [j("Gravitasinya berubah. Atur lompatanmu.")],
  omega: [j("Bentuknya berubah lagi. Jangan menyerah!")],
};

const out = (id: BossId, last: string, lesson: string, reward: string): DialogueLine[] => [b(id, last), j(lesson), j(reward)];

export const BOSS_OUTRO: Record<BossId, DialogueLine[]> = {
  aerovex: out("aerovex", "Udaranya mengalir lagi...", "Ventilasi yang baik membantu mengurangi risiko penularan TBC.", "AERO BURST milikmu. Distrik padat terbuka."),
  crowdex: out("crowdex", "Kapasitas berlebih...", "Etika batuk, masker sesuai situasi, dan udara bertukar saling melengkapi.", "PULSE WAVE aktif. Laboratorium terbuka."),
  stigmax: out("stigmax", "Kalau mereka saling mendukung, aku tak punya tempat...", "TBC dapat diperiksa dan diobati. Dukungan lebih berarti daripada ketakutan.", "BIO SHIELD kini milikmu."),
  pyroclast: out("pyroclast", "Tungku... padam...", "Pengobatan TBC dijalani sampai selesai sesuai anjuran tenaga kesehatan.", "INFERNO DRIVE terbuka."),
  cryovant: out("cryovant", "Esku... retak...", "Batuk berkepanjangan perlu diperiksakan. Jangan menebak sendiri.", "CRYO EDGE milikmu."),
  voltarix: out("voltarix", "Sirkuit terputus...", "Informasi yang benar melindungi lebih banyak orang daripada kabar yang menakutkan.", "THUNDER ARC siap."),
  tremorax: out("tremorax", "Tanah... diam...", "Lingkungan rumah yang terang dan berventilasi baik tetap perlu kebiasaan sehat lainnya.", "TITAN BREAKER terbuka."),
  toximor: out("toximor", "Kabutku tersapu...", "Orang yang berobat butuh teman yang mengingatkan, bukan yang menghakimi.", "TOXIC REAPER milikmu."),
  nebulord: out("nebulord", "Orbitku runtuh...", "Satu bentengnya lagi. Kamu sudah jauh.", "NEBULA WINGS terbuka. Setelah lompatan ganda, tekan lompat lagi untuk terbang."),
  omega: [
    b("omega", "Mustahil... kalian tidak sendirian..."),
    j("TBC dapat dicegah dan diobati. Periksa, jalani pengobatan sampai tuntas, dan saling mendukung."),
    g("Terima kasih, JAKIR."),
    j("Terima kasih juga, Guardian. OMEGA CORE milikmu. Misi selesai."),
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
  medical: "Periksa, jangan takut.",
  foundry: "Selesaikan pengobatan sesuai anjuran.",
  cryo: "Batuk berkepanjangan perlu diperiksakan.",
  power: "Saring informasi sebelum membagikannya.",
  mine: "Kebiasaan sehat saling melengkapi.",
  waste: "Jadilah pendukung, bukan penghakim.",
  orbital: "Sedikit lagi.",
  core: "Periksa, obati sampai tuntas, dan saling mendukung.",
};
