import json
from lib import *
M=json.load(open(f'{OUT}/metadata/asset-manifest.json'))
sh=[[s['key'],s['path'],s['frameWidth'],s['frameHeight'],s['anim'],s['frames'],s['frameRate'],s['repeat']] for s in M['sheets']]
im=[[i['key'],i['path']] for i in M['images']]
j=lambda rows:'[\n'+''.join('  '+json.dumps(r)+',\n' for r in rows)+']'
ts='''// Contoh pemakaian aset Laskar Anti Kuman dengan Phaser 3.90.
// Salin isi folder aset ke public/assets/game/ pada proyek Next.js.
// File ini dibuat dari metadata/asset-manifest.json, jadi nama dan ukurannya cocok.
import Phaser from "phaser";

export const BASE = "/assets/game/";

// [key, path, frameWidth, frameHeight, animKey, frames, frameRate, repeat]
type SheetDef = [string, string, number, number, string | null, number, number, number];
export const SHEETS: SheetDef[] = '''+j(sh)+''';

export const IMAGES: [string, string][] = '''+j(im)+''';

export function preloadAssets(scene: Phaser.Scene): void {
  scene.load.setPath(BASE);
  for (const [key, path, frameWidth, frameHeight] of SHEETS) {
    scene.load.spritesheet(key, path, { frameWidth, frameHeight });
  }
  for (const [key, path] of IMAGES) scene.load.image(key, path);
  scene.load.tilemapTiledJSON("level-example", "environments/tilesets/level-example.json");
  scene.load.setPath("");
}

export function registerAnimations(scene: Phaser.Scene): void {
  for (const [texture, , , , key, frames, frameRate, repeat] of SHEETS) {
    if (!key || scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(texture, { start: 0, end: frames - 1 }),
      frameRate,
      repeat,
    });
  }
}

export class ExampleScene extends Phaser.Scene {
  private parallax: { sprite: Phaser.GameObjects.TileSprite; factor: number }[] = [];

  constructor() {
    super("example");
  }

  preload(): void {
    preloadAssets(this);
  }

  create(): void {
    registerAnimations(this);
    this.parallax = [];
    const { width, height } = this.scale;
    const layers: [string, number, number][] = [
      ["bg-sky", 0.1, -30],
      ["bg-city", 0.4, -20],
      ["bg-front", 1.15, 20],
    ];
    for (const [key, factor, depth] of layers) {
      const sprite = this.add.tileSprite(0, 0, width, height, key).setOrigin(0).setScrollFactor(0).setDepth(depth);
      this.parallax.push({ sprite, factor });
    }

    const map = this.make.tilemap({ key: "level-example" });
    const tiles = map.addTilesetImage("community-tiles", "tiles")!;
    map.createLayer("decoration", tiles)!.setDepth(-1);
    const ground = map.createLayer("ground", tiles)!;
    ground.setCollisionByProperty({ solid: true });
    // Platform satu arah: hanya menahan dari atas.
    ground.forEachTile((tile) => {
      if (tile.properties.oneway) tile.setCollision(false, false, true, false);
    });

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    const hero = this.physics.add.sprite(120, 300, "hero-idle");
    (hero.body as Phaser.Physics.Arcade.Body).setSize(28, 72).setOffset(34, 19).setGravityY(900);
    hero.setCollideWorldBounds(true).play("hero-idle");

    const germ = this.physics.add.sprite(600, 320, "germ-small-idle");
    (germ.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setCircle(20, 28, 30);
    germ.play("germ-small-move");

    const health = this.physics.add.staticSprite(384, 300, "item-health-float");
    health.play("item-health-float");

    this.physics.add.collider(hero, ground);
    this.physics.add.overlap(hero, health, () => {
      this.add.sprite(health.x, health.y, "healing").play("healing").once("animationcomplete", (_a: unknown, _f: unknown, s: Phaser.GameObjects.Sprite) => s.destroy());
      health.destroy();
    });
    this.cameras.main.startFollow(hero, true, 0.1, 0.1);
  }

  update(): void {
    for (const { sprite, factor } of this.parallax) sprite.tilePositionX = this.cameras.main.scrollX * factor;
  }
}
'''
write('examples/phaser-asset-loader.ts',ts)

cat='# Katalog Aset\n\n## Sprite sheet (grid horizontal, frame 0 di kiri)\n\n| Key | File | Frame | Jumlah | FPS |\n|---|---|---|---|---|\n'
cat+=''.join(f"| {s['key']} | {s['path']} | {s['frameWidth']}×{s['frameHeight']} | {s['frames']} | {s['frameRate'] or '-'} |\n" for s in M['sheets'])
cat+='\n## Gambar\n\n| Key | File | Ukuran |\n|---|---|---|\n'+''.join(f"| {i['key']} | {i['path']} | {i['width']}×{i['height']} |\n" for i in M['images'])
cat+='\nSVG: '+str(len(M['svg'])+5)+' file di ui/ (ikon, meter energi, tombol).\n\n`checkpoint-structure`: frame 0 nonaktif, 1 aktif. `exit-gate`: frame 0 tertutup, 1 terbuka.\n'
write('ASSET-CATALOG.md',cat)
write('README.md','''# Laskar Anti Kuman — Paket Aset Game 2D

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
''')
write('LICENSE.md','''# Lisensi

Aset dalam paket ini dibuat khusus untuk proyek Laskar Anti Kuman dengan bantuan AI (Claude),
digambar dari nol sebagai vektor lewat kode, tanpa menyalin gambar pihak lain.
Pemilik proyek bebas memakai, mengubah, dan mendistribusikannya sebagai bagian dari proyek.

Tidak ada jaminan orisinalitas hukum atau bebas sengketa merek. Untuk rilis komersial, lakukan peninjauan sendiri.
''')
