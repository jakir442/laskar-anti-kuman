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
  "ventilation-intro": [j("{nama}, udara di menara ini terjebak. Kita buka jalannya."), g("Blaster dan pedang siap."), j("Kuman di sini metafora risiko, bukan orang yang sakit."), j("Tekan lompat sekali lagi di udara untuk lompatan kedua.")],
  "district-intro": [j("{nama}, distrik padat. Drone dan mesin angkat ada di mana-mana. Jaga ritmemu.")],
  "medical-intro": [j("{nama}, laboratorium mikroba fiktif. Sinyal ketakutan berasal dari sini.")],
  "foundry-intro": [j("{nama}, pabrik energi. Lantainya bergerak dan apinya berkala. Baca polanya dulu.")],
  "cryo-intro": [j("{nama}, dingin sekali. Lantai es membuatmu meluncur, jadi berhenti lebih awal.")],
  "power-intro": [j("{nama}, pembangkit ini berdenyut. Pijakannya menyala bergantian.")],
  "mine-intro": [j("{nama}, tambang tua. Kalau dengar gemuruh, jangan diam di bawahnya.")],
  "waste-intro": [j("{nama}, zona limbah. Kabutnya datang bergelombang, tunggu lalu maju.")],
  "orbital-intro": [j("{nama}, stasiun orbital. Gravitasi di sini tidak bisa dipercaya.")],
  "core-intro": [j("{nama}, ini bentengnya. Semua yang kamu pelajari akan diuji."), g("Kita selesaikan bersama.")],
  "tip-sword": [j("{nama}, tebasan pedang bisa menghancurkan peluru. Serang juga mengisi Overdrive.")],
  "tip-jet": [j("{nama}, tanda kuning berarti semburan akan aktif. Tunggu, lalu lewat.")],
  "tip-wind": [j("{nama}, angin mendorongmu. Dash bisa melawannya.")],
  "tip-drone": [j("{nama}, drone menembak dari atas. Lompat dan tebas, atau tembak saat mendekat.")],
  "tip-elite": [j("{nama}, penjaga elit. Jangan serbu, hindari terjangannya lalu balas.")],
  "tip-laser": [j("{nama}, pintu laser berdenyut. Dash tepat setelah padam.")],
  "tip-crumble": [j("{nama}, pijakan retak. Jangan berdiri terlalu lama.")],
  "tip-conveyor": [j("{nama}, ban berjalan. Arahnya bisa membantu atau menjebakmu.")],
  "tip-ice": [j("{nama}, es. Lepaskan arah lebih cepat agar tidak meluncur ke jurang.")],
  "tip-blink": [j("{nama}, pijakan berkedip sebelum hilang. Hitung iramanya.")],
  "tip-switch": [j("{nama}, sakelar tertutup di atas itu butuh Thunder Arc. Ingat tempatnya.")],
  "tip-rock": [j("{nama}, retakan di langit-langit. Lewati dengan cepat.")],
  "tip-gravity": [j("{nama}, gravitasi rendah. Lompatanmu lebih jauh, tapi turunnya lambat.")],
  "ventilation-preboss": [j("{nama}, penjaga menara di depan. Pedang adalah kelemahannya.")],
  "district-preboss": [j("{nama}, mesin itu memanggil drone. Aero Burst mengganggu intinya.")],
  "medical-preboss": [j("{nama}, ia memakai ilusi. Pulse Wave mengungkap yang asli.")],
  "foundry-preboss": [j("{nama}, panasnya gila. Bio Shield akan sangat membantu.")],
  "cryo-preboss": [j("{nama}, inti esnya rapuh terhadap panas. Inferno Drive.")],
  "power-preboss": [j("{nama}, bekukan sirkuitnya dengan Cryo Edge.")],
  "mine-preboss": [j("{nama}, ia bergerak di bawah tanah. Lihat tanda di lantai. Petir melemahkannya.")],
  "waste-preboss": [j("{nama}, cari ruang aman saat kabut naik. Titan Breaker menembus zirahnya.")],
  "orbital-preboss": [j("{nama}, penguasa orbit. Toxic Reaper mengacaukan perisainya.")],
  "core-preboss": [j("{nama}, Omega Kuman. Tiga lapis pertahanan. Nebula Wings akan memberimu ruang.")],
  "puzzle-order": [j("{nama}, pintu ini terkunci sandi. Lihat urutan di papan, lalu serang bola sesuai urutannya.")],
  "puzzle-memory": [j("{nama}, perhatikan cahayanya baik-baik. Ulangi urutan yang sama.")],
  "puzzle-lamps": [j("{nama}, semua lampu harus menyala. Ingat, tetangganya ikut berubah.")],
  "puzzle-riddle": [j("{nama}, uji pikiranmu. Salah jawab akan memancing kuman.")],
  "puzzle-hint": [j("{nama}, pelan-pelan. Kalau lampu: coba dari ujung kiri dan perhatikan polanya. Kalau sandi: ikuti yang bergoyang.")],
  "secret-found": [j("{nama}, ada jalur tersembunyi di atas. Penasaran boleh, asal hati-hati.")],
  "siege-first": [j("{nama}, pintu terkunci! Bersihkan semua gelombang untuk membukanya.")],
  "low-health": [j("{nama}, nyawamu kritis! Mundur sebentar, baca serangannya.")],
};

export const BOSS_INTRO: Record<BossId, DialogueLine[]> = {
  aerovex: [b("aerovex", "Jendela ditutup, udara diam. Di sini aku berkuasa!"), j("{nama}, kalau begitu kami buka.")],
  crowdex: [b("crowdex", "Makin sesak, makin kuat mesinku!"), g("Keselamatan warga tidak bisa diabaikan."), j("{nama}, incar saat mesinnya berhenti.")],
  stigmax: [b("stigmax", "Sembunyikan batukmu. Orang akan menjauhimu..."), g("Itu bohong. Memeriksakan diri adalah langkah berani."), j("{nama}, jangan dengarkan dia. Aku di sampingmu.")],
  pyroclast: [b("pyroclast", "Tungkuku tidak pernah padam!"), j("{nama}, semua mesin punya jeda. Cari jedanya.")],
  cryovant: [b("cryovant", "Diam. Membeku. Menyerahlah."), g("Aku masih bergerak."), j("{nama}, terus bergerak supaya tidak membeku.")],
  voltarix: [b("voltarix", "Seluruh sirkuit menuruti perintahku!"), j("{nama}, perhatikan lantainya, bukan cuma dia.")],
  tremorax: [b("tremorax", "GRRAAH! Tanah ini milikku!"), j("{nama}, kalau ia menghilang, lihat ke bawah.")],
  toximor: [b("toximor", "Hirup kabutku, pahlawan."), g("Tidak hari ini."), j("{nama}, cari ruang aman saat kabutnya naik.")],
  nebulord: [b("nebulord", "Di orbitku, kalian hanya debu."), j("{nama}, debu yang keras kepala.")],
  omega: [b("omega", "Semua penjagaku jatuh. Kalian akan menghadapi semuanya sekaligus!"), j("{nama}, ini saatnya."), g("Untuk semua orang yang saling menjaga.")],
};

export const BOSS_PHASE: Record<BossId, DialogueLine[]> = {
  aerovex: [j("{nama}, ia mulai menyedot udara! Lari menjauh.")],
  crowdex: [j("{nama}, ia akan menerjang. Naik ke pijakan atau dash.")],
  stigmax: [j("{nama}, ilusinya makin liar. Tetap tenang.")],
  pyroclast: [j("{nama}, lantainya akan jadi lava. Naik!")],
  cryovant: [j("{nama}, badai beku! Tanda biru memperlambatmu.")],
  voltarix: [j("{nama}, sinar penuh! Lompati yang rendah, tetap di tanah saat tinggi.")],
  tremorax: [j("{nama}, ia menggali lebih cepat. Jangan berhenti.")],
  toximor: [j("{nama}, kabutnya menebal. Cari lingkaran hijau.")],
  nebulord: [j("{nama}, gravitasinya berubah. Atur lompatanmu.")],
  omega: [j("{nama}, bentuknya berubah lagi. Jangan menyerah!")],
};

const out = (id: BossId, last: string, lesson: string, reward: string): DialogueLine[] => [b(id, last), j(lesson), j(reward)];

export const BOSS_OUTRO: Record<BossId, DialogueLine[]> = {
  aerovex: out("aerovex", "Udaranya mengalir lagi...", "Ventilasi yang baik membantu mengurangi risiko penularan TBC.", "{nama}, AERO BURST milikmu. Distrik padat terbuka."),
  crowdex: out("crowdex", "Kapasitas berlebih...", "Etika batuk, masker sesuai situasi, dan udara bertukar saling melengkapi.", "{nama}, PULSE WAVE aktif. Laboratorium terbuka."),
  stigmax: out("stigmax", "Kalau mereka saling mendukung, aku tak punya tempat...", "TBC dapat diperiksa dan diobati. Dukungan lebih berarti daripada ketakutan.", "{nama}, BIO SHIELD kini milikmu."),
  pyroclast: out("pyroclast", "Tungku... padam...", "Pengobatan TBC dijalani sampai selesai sesuai anjuran tenaga kesehatan.", "{nama}, INFERNO DRIVE terbuka."),
  cryovant: out("cryovant", "Esku... retak...", "Batuk berkepanjangan perlu diperiksakan. Jangan menebak sendiri.", "{nama}, CRYO EDGE milikmu."),
  voltarix: out("voltarix", "Sirkuit terputus...", "Informasi yang benar melindungi lebih banyak orang daripada kabar yang menakutkan.", "{nama}, THUNDER ARC siap."),
  tremorax: out("tremorax", "Tanah... diam...", "Lingkungan rumah yang terang dan berventilasi baik tetap perlu kebiasaan sehat lainnya.", "{nama}, TITAN BREAKER terbuka."),
  toximor: out("toximor", "Kabutku tersapu...", "Orang yang berobat butuh teman yang mengingatkan, bukan yang menghakimi.", "{nama}, TOXIC REAPER milikmu."),
  nebulord: out("nebulord", "Orbitku runtuh...", "Satu bentengnya lagi. Kamu sudah jauh.", "{nama}, NEBULA WINGS terbuka. Setelah lompatan ganda, tekan lompat lagi untuk terbang."),
  omega: [
    b("omega", "Mustahil... kalian tidak sendirian..."),
    j("TBC dapat dicegah dan diobati. Periksa, jalani pengobatan sampai tuntas, dan saling mendukung."),
    g("Terima kasih, JAKIR."),
    j("Terima kasih juga, {nama}. OMEGA CORE milikmu. Misi selesai."),
  ],
};

/** Dipakai saat pemain kalah; satu dipilih acak. */
export const DEATH_LINES: DialogueLine[][] = [
  [j("{NAMA}!!! TIDAAAK! Bertahanlah!"), j("Tarik napas, {nama}. Pelajari polanya, lalu kita coba lagi.")],
  [j("{NAMA}!!! JANGAN MENYERAH!"), j("Aku masih di sini, {nama}. Bangkit, kita selesaikan bersama.")],
  [j("{NAMA}!!! Bertahan! Dengar suaraku!"), j("Tidak apa-apa jatuh, {nama}. Yang penting bangkit lagi.")],
];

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
