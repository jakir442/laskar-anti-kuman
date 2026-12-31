import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import { RIDDLES } from "../data/riddles";
import type { PuzzleData } from "../types";
import { audio } from "./audio";

const G = CFG.groundY;
const COLORS = [0x38bdf8, 0xf472b6, 0xfacc15, 0x4ade80, 0xc084fc];

export type PuzzleHooks = {
  /** Kesalahan ke-n; scene boleh memberi petunjuk atau memunculkan kuman. */
  wrong(puzzle: PuzzleData, mistakes: number): void;
  solved(puzzle: PuzzleData): void;
};

type Item = { x: number; y: number; art: Phaser.GameObjects.Container; wait: number; color: number };

/** Satu ruang teka-teki berpintu. Semua objek diaktifkan dengan serangan apa pun. */
export class Puzzle {
  private items: Item[] = [];
  private order: number[] = [];
  private progress = 0;
  private lamps: boolean[] = [];
  private mistakes = 0;
  private playing = false;
  private seen = false;
  private sign: Phaser.GameObjects.Text;
  private replay: Item | null = null;
  done = false;

  constructor(private scene: Phaser.Scene, readonly data: PuzzleData, private open: () => void, private hooks: PuzzleHooks) {
    const cx = data.x + 480;
    scene.add.rectangle(cx, 185, 620, 128, 0x0f172a, 0.92).setStrokeStyle(4, 0xfbbf24).setDepth(3);
    this.sign = scene.add.text(cx, 185, "", { fontSize: "19px", fontStyle: "bold", color: "#ffffff", align: "center", wordWrap: { width: 590 }, lineSpacing: 6 }).setOrigin(0.5).setDepth(4);
    this.build();
  }

  private item(x: number, color: number, label: string, shape = -1): Item {
    const y = G - 46;
    const base = this.scene.add.rectangle(0, 34, 46, 24, 0x334155).setStrokeStyle(3, 0x0f172a);
    const orb = this.scene.add.circle(0, 0, 27, color).setStrokeStyle(4, 0x0f172a);
    const art = this.scene.add.container(this.data.x + x, y, [base, orb]).setDepth(5);
    if (shape >= 0) art.add(this.mark(shape, 0, 0, 13));
    if (label) art.add(this.scene.add.text(0, 0, label, { fontSize: label.length > 4 ? "13px" : "20px", fontStyle: "bold", color: "#0f172a", align: "center", wordWrap: { width: 90 } }).setOrigin(0.5));
    return { x: this.data.x + x, y, art, wait: 0, color };
  }

  private mark(shape: number, x: number, y: number, r: number): Phaser.GameObjects.Shape {
    const make = [
      () => this.scene.add.circle(x, y, r, 0xffffff),
      () => this.scene.add.rectangle(x, y, r * 1.7, r * 1.7, 0xffffff),
      () => this.scene.add.triangle(x, y, 0, r * 2, r, 0, r * 2, r * 2, 0xffffff),
      () => this.scene.add.star(x, y, 5, r * 0.5, r * 1.15, 0xffffff),
    ][shape];
    return make().setStrokeStyle(2, 0x0f172a);
  }

  private build(): void {
    const kind = this.data.kind;
    if (kind === "order") {
      this.items = [0, 1, 2, 3].map((i) => this.item(230 + i * 150, COLORS[i], "", i));
      this.order = Phaser.Utils.Array.Shuffle([0, 1, 2, 3]);
      this.sign.setText("SERANG SESUAI URUTAN\n\n").setY(185);
      this.order.forEach((value, i) => {
        const x = this.data.x + 366 + i * 76;
        this.scene.add.circle(x, 208, 24, COLORS[value]).setStrokeStyle(3, 0xffffff).setDepth(4);
        this.mark(value, x, 208, 12).setDepth(5);
      });
    } else if (kind === "memory") {
      this.items = [0, 1, 2, 3].map((i) => this.item(300 + i * 140, COLORS[i], ""));
      this.replay = this.item(150, 0xe2e8f0, "PUTAR");
      this.order = Array.from({ length: 4 }, () => Phaser.Math.Between(0, 3));
      this.sign.setText("INGAT URUTAN CAHAYA\nSerang PUTAR untuk melihatnya lagi, lalu ulangi.");
    } else if (kind === "lamps") {
      this.items = [0, 1, 2, 3, 4].map((i) => this.item(220 + i * 130, 0x475569, String(i + 1)));
      this.lamps = [true, true, true, true, true];
      do {
        for (let i = 0; i < 5; i += 1) if (Math.random() < 0.5) this.toggle(i);
      } while (this.lamps.every(Boolean));
      this.paint();
      this.sign.setText("NYALAKAN SEMUA LAMPU\nMenyerang satu lampu juga membalik lampu di sebelahnya.");
    } else {
      this.ask();
    }
  }

  private ask(): void {
    this.items.forEach((item) => item.art.destroy());
    const riddle = Phaser.Utils.Array.GetRandom(RIDDLES);
    const answers = Phaser.Utils.Array.Shuffle([0, 1, 2]);
    this.items = answers.map((value, i) => this.item(300 + i * 180, COLORS[i], riddle.answers[value]));
    this.order = [answers.indexOf(0)];
    this.sign.setText(`TEKA-TEKI\n${riddle.question}\nSerang jawaban yang benar.`);
  }

  private toggle(index: number): void {
    for (const i of [index - 1, index, index + 1]) if (i >= 0 && i < 5) this.lamps[i] = !this.lamps[i];
  }

  private paint(): void {
    this.items.forEach((item, i) => (item.art.getAt(1) as Phaser.GameObjects.Arc).setFillStyle(this.lamps[i] ? 0xfde047 : 0x475569));
  }

  private flash(item: Item, note: number): void {
    audio.play(`note-${note}`);
    const glow = this.scene.add.circle(item.x, item.y, 44, item.color, 0.7).setDepth(6);
    this.scene.tweens.add({ targets: glow, alpha: 0, scale: 1.4, duration: 380, onComplete: () => glow.destroy() });
  }

  private show(): void {
    if (this.playing) return;
    this.playing = true;
    this.progress = 0;
    this.order.forEach((value, i) => this.scene.time.delayedCall(350 + i * 520, () => this.flash(this.items[value], value)));
    this.scene.time.delayedCall(350 + this.order.length * 520, () => { this.playing = false; });
  }

  update(delta: number, playerX: number): void {
    for (const item of this.items) item.wait = Math.max(0, item.wait - delta);
    if (this.replay) this.replay.wait = Math.max(0, this.replay.wait - delta);
    if (this.data.kind === "memory" && !this.seen && playerX > this.data.x + 120) {
      this.seen = true;
      this.show();
    }
  }

  /** Dipanggil oleh serangan pemain. */
  strike(box: Phaser.Geom.Rectangle): boolean {
    if (this.done) return false;
    const hits = (item: Item) => Phaser.Geom.Intersects.RectangleToRectangle(box, new Phaser.Geom.Rectangle(item.x - 27, item.y - 27, 54, 74));
    if (this.replay && hits(this.replay)) {
      if (this.replay.wait <= 0) { this.replay.wait = 900; this.show(); }
      return true;
    }
    const index = this.items.findIndex(hits);
    if (index < 0) return false;
    const item = this.items[index];
    if (item.wait > 0 || this.playing) return true;
    item.wait = 520;
    this.scene.tweens.add({ targets: item.art, scale: 1.18, yoyo: true, duration: 90 });
    this.press(index, item);
    return true;
  }

  private press(index: number, item: Item): void {
    if (this.data.kind === "lamps") {
      this.toggle(index);
      this.paint();
      audio.play("puzzle-hit");
      if (this.lamps.every(Boolean)) this.solve();
      return;
    }
    if (this.data.kind === "riddle") {
      if (index === this.order[0]) this.solve();
      else { this.fail(); this.ask(); }
      return;
    }
    if (index !== this.order[this.progress]) {
      this.progress = 0;
      this.fail();
      return;
    }
    this.progress += 1;
    this.flash(item, index);
    if (this.progress === this.order.length) this.solve();
  }

  private fail(): void {
    this.mistakes += 1;
    audio.play("puzzle-no");
    this.hooks.wrong(this.data, this.mistakes);
    // Setelah tiga kali salah, langkah berikutnya diberi tanda.
    if (this.mistakes >= 3 && this.data.kind !== "riddle" && this.data.kind !== "lamps") {
      const next = this.items[this.order[0]];
      this.scene.tweens.add({ targets: next.art, y: next.y - 16, yoyo: true, repeat: 3, duration: 180 });
    }
  }

  solve(): void {
    if (this.done) return;
    this.done = true;
    audio.play("puzzle-ok");
    this.sign.setText("TERPECAHKAN! Pintu terbuka.").setColor("#4ade80");
    this.open();
    this.hooks.solved(this.data);
  }
}
