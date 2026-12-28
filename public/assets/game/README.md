# Laskar Anti Kuman — Paket Aset Game 2D

## Cara pasang
Ekstrak ZIP, lalu salin ISI folder `laskar-anti-kuman-assets/` ke `public/assets/game/`:

    mkdir -p public/assets/game
    cp -R laskar-anti-kuman-assets/. public/assets/game/

Folder baru ini tidak menimpa `characters/player.png` yang sudah ada.
Contoh kode: `examples/phaser-asset-loader.ts` (pindahkan ke `src/game/` bila ingin dipakai).
Jalankan hanya di client (dynamic import dengan `ssr: false`). Aktifkan Arcade Physics di config Phaser:
`physics: { default: "arcade" }`, ukuran disarankan 960×544.

## Karakter
- Hero: 96×96, menghadap KANAN (pakai `flipX` untuk kiri), telapak kaki di y=91. Body: 28×72, offset (34,19).
- Kuman: 96×96, menghadap KIRI.
- `hero-atlas.png` 768×864: satu baris per animasi, nama frame `idle_0`, `run_0`, dst.

## Tileset
32×32, 8 kolom × 6 baris (256×192), tanpa margin/spacing. Collision (`solid`, `oneway`, `none`) ada di
`metadata/tileset-metadata.json`. `level-example.json` (format Tiled) berukuran 3200×544.
Jika muncul garis tipis saat kamera di-zoom, set `pixelArt: false, roundPixels: true` atau lakukan tile extrusion.

## Latar parallax (1280×544, loop horizontal)
| File | scrollFactor |
|---|---|
| 01-sky.png | 0.1 |
| 02-city.png | 0.4 |
| 03-foreground.png | 1.15 |

## Catatan konten edukasi
Kuman di sini tokoh fiksi yang mewakili risiko penularan, bukan pasien. Item game bukan pengobatan.
Jendela, ventilasi, dan masker adalah bagian dari upaya pencegahan; tidak satu pun menjamin perlindungan sendirian.

## Keterbatasan
- Gaya vektor yang digambar dengan kode; detailnya lebih sederhana daripada ilustrasi tangan seniman.
- Animasi memakai rig sederhana. Belum ada animasi lari sambil menembak atau memanjat.
- Tidak ada audio atau font.
- Gedung latar berulang tiap 1280 px.
- Contoh loader belum diuji di dalam proyek Next.js kamu.

## source/
Skrip Python pembuat aset (butuh `playwright`, `Pillow`). `python build.py` menulis ke `../output`.
