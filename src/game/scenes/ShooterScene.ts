import Phaser from "phaser";
import { GAME_COLORS as C, cssColor } from "@/game/colors";
import {
  FIRE_INTERVAL,
  GAME_SECONDS,
  GERM_KINDS,
  HUD_HEIGHT,
  INVULN_MS,
  JOY_RADIUS,
  MAX_LIVES,
  PLAYER_SPEED,
  SHIELD_SECONDS,
  ULT_BAR,
  ULT_INVULN_MS,
  ULT_MAX,
  ULT_SHIELD_CHARGE,
  ULT_STAR_CHARGE,
} from "@/game/data/game-config";

/* ------------------------------------------------------------------ */
/* Konstanta                                                           */
/* ------------------------------------------------------------------ */

type GameState = "ready" | "playing" | "paused" | "over";

const FONT = '"Poppins", "Nunito", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const TEXT_RES = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 2);

type Keys = Record<
  "w" | "a" | "s" | "d" | "space" | "r" | "p" | "esc" | "enter" | "q" | "shift",
  Phaser.Input.Keyboard.Key
>;

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export default class ShooterScene extends Phaser.Scene {
  private W = 960;
  private H = 540;

  private player!: Phaser.Physics.Arcade.Sprite;
  private shieldRing!: Phaser.GameObjects.Arc;
  private bubbles!: Phaser.Physics.Arcade.Group;
  private germs!: Phaser.Physics.Arcade.Group;
  private pickups!: Phaser.Physics.Arcade.Group;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: Keys;

  // Status permainan
  private state: GameState = "ready";
  private score = 0;
  private lives = MAX_LIVES;
  private timeLeft = GAME_SECONDS;
  private defeated = 0;
  private fireCooldown = 0;
  private invulnLeft = 0;
  private shieldLeft = 0;
  private reduceMotion = false;

  // Ulti
  private ultCharge = 0;
  private ultsUsed = 0;
  private ultTween: Phaser.Tweens.Tween | null = null;
  private ultObjects: Phaser.GameObjects.GameObject[] = [];
  private ultPulse: Phaser.Tweens.Tween | null = null;

  // HUD
  private hearts: Phaser.GameObjects.Image[] = [];
  private scoreText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private timeBar!: Phaser.GameObjects.Graphics;
  private shieldHud!: Phaser.GameObjects.Container;
  private shieldHudText!: Phaser.GameObjects.Text;
  private ultIcon!: Phaser.GameObjects.Image;
  private ultLabel!: Phaser.GameObjects.Text;
  private ultBar!: Phaser.GameObjects.Graphics;
  private damageFlash!: Phaser.GameObjects.Rectangle;

  // Overlay (mulai, jeda, hasil)
  private overlay: Phaser.GameObjects.Container | null = null;

  // Kontrol sentuh
  private touchEnabled = false;
  private joyBase!: Phaser.GameObjects.Arc;
  private joyKnob!: Phaser.GameObjects.Arc;
  private fireButton!: Phaser.GameObjects.Container;
  private ultBtn!: Phaser.GameObjects.Container;
  private ultBtnG!: Phaser.GameObjects.Graphics;
  private ultBtnIcon!: Phaser.GameObjects.Image;
  private joy = { id: -1, baseX: 0, baseY: 0, vec: new Phaser.Math.Vector2(0, 0) };
  private fireId = -1;
  private touchFiring = false;

  constructor() {
    super("ShooterScene");
  }

  preload() {
    this.load.image("player-sprite", "/assets/game/characters/player.png");
  }

  /* ---------------------------------------------------------------- */
  /* Siklus hidup                                                      */
  /* ---------------------------------------------------------------- */

  create() {
    this.W = this.scale.width;
    this.H = this.scale.height;

    this.state = "ready";
    this.score = 0;
    this.lives = MAX_LIVES;
    this.timeLeft = GAME_SECONDS;
    this.defeated = 0;
    this.fireCooldown = 0;
    this.invulnLeft = 0;
    this.shieldLeft = 0;
    this.ultCharge = 0;
    this.ultsUsed = 0;
    this.ultTween = null;
    this.ultObjects = [];
    this.ultPulse = null;
    this.overlay = null;
    this.hearts = [];
    this.joy.id = -1;
    this.joy.vec.set(0, 0);
    this.fireId = -1;
    this.touchFiring = false;
    this.reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

    this.time.paused = false;
    this.physics.resume();
    this.physics.world.setBounds(0, HUD_HEIGHT, this.W, this.H - HUD_HEIGHT);
    this.input.addPointer(2); // multi-touch: joystick + tombol tembak + ulti

    this.createTextures();
    this.createBackground();
    this.createPlayer();
    this.createGroups();
    this.createHUD();
    this.createTouchControls();
    this.setupKeyboard();
    this.setupPointer();
    this.setupCollisions();

    this.showStartOverlay();
  }

  update(_time: number, delta: number) {
    this.handleMetaKeys();
    if (this.state !== "playing") return;

    if (this.justDown(this.keys?.q) || this.justDown(this.keys?.shift)) this.castUlti();

    this.movePlayer();
    this.handleShooting(delta);
    this.updateStatusTimers(delta);
    this.recycleObjects();
  }

  /* ---------------------------------------------------------------- */
  /* Tekstur (digambar dengan kode, outline gelap sesuai panduan)      */
  /* ---------------------------------------------------------------- */

  private makeTexture(
    key: string,
    width: number,
    height: number,
    draw: (g: Phaser.GameObjects.Graphics) => void,
  ) {
    if (this.textures.exists(key)) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    draw(g);
    g.generateTexture(key, width, height);
    g.destroy();
  }

  private createTextures() {
    // Pemain: anak bermasker (siluet manusia, bukan bulatan polos)
    this.makeTexture("player", 64, 64, (g) => {
      g.fillStyle(C.primary, 1);
      g.fillRoundedRect(14, 40, 36, 22, 8);
      g.lineStyle(3, C.ink, 1);
      g.strokeRoundedRect(14, 40, 36, 22, 8);

      g.fillStyle(C.inkSoft, 1);
      g.fillCircle(32, 25, 19);
      g.strokeCircle(32, 25, 19);
      g.fillStyle(C.skin, 1);
      g.fillCircle(32, 30, 16);
      g.strokeCircle(32, 30, 16);

      g.fillStyle(C.surface, 1);
      g.fillRoundedRect(20, 32, 24, 11, 4);
      g.lineStyle(2, C.ink, 1);
      g.strokeRoundedRect(20, 32, 24, 11, 4);
      g.lineBetween(20, 36, 15, 33);
      g.lineBetween(44, 36, 49, 33);

      g.fillStyle(C.ink, 1);
      g.fillCircle(26, 28, 2.4);
      g.fillCircle(38, 28, 2.4);
    });

    // Kuman kartun (metafora risiko): bulat berduri, mata marah, outline gelap
    GERM_KINDS.forEach((kind) => this.makeGermTexture(kind.key, kind.radius));

    // Gelembung sabun (projectile)
    this.makeTexture("bubble", 20, 20, (g) => {
      g.fillStyle(C.secondaryLight, 1);
      g.fillCircle(10, 10, 8);
      g.lineStyle(2.5, C.secondaryStrong, 1);
      g.strokeCircle(10, 10, 8);
      g.lineStyle(2, C.surface, 1);
      g.beginPath();
      g.arc(10, 10, 4.5, Math.PI * 1.1, Math.PI * 1.6, false);
      g.strokePath();
    });

    // Bintang (collectible)
    this.makeTexture("star", 44, 44, (g) => {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (Math.PI / 5) * i;
        const r = i % 2 === 0 ? 18 : 8;
        pts.push({ x: 22 + Math.cos(a) * r, y: 23 + Math.sin(a) * r });
      }
      g.fillStyle(C.accentLight, 1);
      g.fillPoints(pts, true);
      g.lineStyle(3, C.ink, 1);
      g.strokePoints(pts, true);
    });

    // Perisai (item perlindungan)
    this.makeTexture("shield", 48, 54, (g) => {
      const pts = [
        { x: 24, y: 4 },
        { x: 42, y: 10 },
        { x: 42, y: 28 },
        { x: 34, y: 42 },
        { x: 24, y: 50 },
        { x: 14, y: 42 },
        { x: 6, y: 28 },
        { x: 6, y: 10 },
      ];
      g.fillStyle(C.primary, 1);
      g.fillPoints(pts, true);
      g.lineStyle(3, C.ink, 1);
      g.strokePoints(pts, true);
      g.lineStyle(4.5, C.ink, 1);
      g.lineBetween(15, 27, 22, 34);
      g.lineBetween(22, 34, 34, 18);
    });

    // Ikon ulti: petir kuning beroutline gelap
    this.makeTexture("ulti", 48, 52, (g) => {
      const pts = [
        { x: 28, y: 3 },
        { x: 9, y: 28 },
        { x: 21, y: 28 },
        { x: 15, y: 49 },
        { x: 39, y: 20 },
        { x: 26, y: 20 },
        { x: 34, y: 3 },
      ];
      g.fillStyle(C.accentLight, 1);
      g.fillPoints(pts, true);
      g.lineStyle(3, C.ink, 1);
      g.strokePoints(pts, true);
    });

    // Ikon nyawa: hati penuh (isi) dan kosong (garis), bentuk berbeda dari warna
    const heart = (cx: number, cy: number, s: number) => {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < 48; i++) {
        const t = (Math.PI * 2 * i) / 48;
        const x = 16 * Math.sin(t) ** 3;
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push({ x: cx + x * s, y: cy + y * s });
      }
      return pts;
    };
    this.makeTexture("heart", 36, 34, (g) => {
      const pts = heart(18, 17, 0.95);
      g.fillStyle(C.danger, 1);
      g.fillPoints(pts, true);
      g.lineStyle(2.5, C.surface, 1);
      g.strokePoints(pts, true);
    });
    this.makeTexture("heart-empty", 36, 34, (g) => {
      const pts = heart(18, 17, 0.95);
      g.lineStyle(2.5, C.subtle, 1);
      g.strokePoints(pts, true);
    });
  }

  private makeGermTexture(key: string, r: number) {
    const size = Math.ceil(r * 3.2 + 20);
    const c = size / 2;
    this.makeTexture(key, size, size, (g) => {
      const spikes = 10;
      const len = r * 1.4;
      const thick = Math.max(4, r * 0.26);
      const tip = (k: number) => {
        const a = ((Math.PI * 2) / spikes) * k;
        return { x: c + Math.cos(a) * len, y: c + Math.sin(a) * len };
      };

      for (let k = 0; k < spikes; k++) {
        const t = tip(k);
        g.lineStyle(thick + 6, C.ink, 1);
        g.lineBetween(c, c, t.x, t.y);
        g.fillStyle(C.ink, 1);
        g.fillCircle(t.x, t.y, thick * 0.7 + 3);
      }
      for (let k = 0; k < spikes; k++) {
        const t = tip(k);
        g.lineStyle(thick, C.danger, 1);
        g.lineBetween(c, c, t.x, t.y);
        g.fillStyle(C.danger, 1);
        g.fillCircle(t.x, t.y, thick * 0.7);
      }

      g.fillStyle(C.danger, 1);
      g.fillCircle(c, c, r);
      g.lineStyle(3, C.ink, 1);
      g.strokeCircle(c, c, r);

      [-1, 1].forEach((d) => {
        const ex = c + d * r * 0.36;
        g.fillStyle(C.surface, 1);
        g.fillEllipse(ex, c - r * 0.1, r * 0.44, r * 0.52);
        g.lineStyle(2, C.ink, 1);
        g.strokeEllipse(ex, c - r * 0.1, r * 0.44, r * 0.52);
        g.fillStyle(C.ink, 1);
        g.fillCircle(ex - d * r * 0.05, c - r * 0.06, Math.max(1.5, r * 0.1));
      });

      g.lineStyle(Math.max(2, r * 0.11), C.ink, 1);
      g.lineBetween(c - r * 0.64, c - r * 0.54, c - r * 0.14, c - r * 0.34);
      g.lineBetween(c + r * 0.64, c - r * 0.54, c + r * 0.14, c - r * 0.34);

      g.lineStyle(Math.max(1.8, r * 0.09), C.ink, 1);
      g.beginPath();
      g.moveTo(c - r * 0.34, c + r * 0.42);
      g.lineTo(c - r * 0.17, c + r * 0.28);
      g.lineTo(c, c + r * 0.42);
      g.lineTo(c + r * 0.17, c + r * 0.28);
      g.lineTo(c + r * 0.34, c + r * 0.42);
      g.strokePath();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Latar & objek                                                     */
  /* ---------------------------------------------------------------- */

  private createBackground() {
    const { W, H } = this;
    this.cameras.main.setBackgroundColor(C.background);

    const bg = this.add.graphics().setDepth(-10);
    bg.fillGradientStyle(C.secondaryPale, C.secondaryPale, C.primaryPale, C.primaryPale, 1);
    bg.fillRect(0, 0, W, H);

    // Bukit pastel tanpa outline: lingkungan harus "tenang" agar objek terbaca
    bg.fillStyle(C.primarySoft, 1);
    bg.fillEllipse(170, H - 30, 720, 280);
    bg.fillEllipse(780, H - 20, 820, 320);
    bg.fillStyle(C.primaryLight, 0.55);
    bg.fillEllipse(430, H, 700, 170);

    // Tanah
    bg.fillStyle(C.wood, 1);
    bg.fillRect(0, H - 34, W, 34);
    bg.fillStyle(C.primaryLight, 1);
    bg.fillRect(0, H - 42, W, 10);
    bg.lineStyle(3, C.woodDark, 1);
    bg.lineBetween(0, H - 34, W, H - 34);

    // Awan yang bergerak pelan (dimatikan bila pengguna mengurangi animasi)
    [
      { x: 140, y: 130, s: 1 },
      { x: 560, y: 200, s: 0.8 },
      { x: 820, y: 120, s: 1.15 },
    ].forEach((cloud, i) => {
      const parts = this.add.container(cloud.x, cloud.y).setDepth(-9).setScale(cloud.s);
      parts.add([
        this.add.ellipse(0, 6, 120, 34, C.surface, 0.95),
        this.add.ellipse(-26, -6, 54, 40, C.surface, 0.95),
        this.add.ellipse(14, -12, 66, 46, C.surface, 0.95),
      ]);
      if (!this.reduceMotion) {
        this.tweens.add({
          targets: parts,
          x: cloud.x + 70,
          duration: 14000 + i * 3000,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
    });

    // Kilatan tepi layar saat terkena (sekali per kejadian, jauh di bawah 3 kedip/detik)
    this.damageFlash = this.add.rectangle(W / 2, H / 2, W, H, C.danger, 0).setDepth(15);
  }

  private createPlayer() {
    this.player = this.physics.add
      .sprite(this.W / 2, this.H - 110, "player-sprite")
      .setDisplaySize(64, 64);

    this.player.setCircle(20, 12, 12);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(5);

    this.shieldRing = this.add
      .circle(0, 0, 40, C.secondaryLight, 0.28)
      .setStrokeStyle(3, C.secondaryStrong, 1)
      .setDepth(6)
      .setVisible(false);
  }

  private createGroups() {
    this.bubbles = this.physics.add.group({ allowGravity: false });
    this.germs = this.physics.add.group({ allowGravity: false });
    this.pickups = this.physics.add.group({ allowGravity: false });
  }

  private setupCollisions() {
    this.physics.add.overlap(this.bubbles, this.germs, this.hitGerm, undefined, this);
    this.physics.add.overlap(this.player, this.germs, this.hitPlayer, undefined, this);
    this.physics.add.overlap(this.player, this.pickups, this.collectPickup, undefined, this);
  }

  /* ---------------------------------------------------------------- */
  /* HUD                                                               */
  /* ---------------------------------------------------------------- */

  private text(
    x: number,
    y: number,
    content: string,
    size: number,
    color: number,
    opts: { bold?: boolean; origin?: [number, number]; align?: string; wrap?: number } = {},
  ) {
    const t = this.add.text(x, y, content, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      color: cssColor(color),
      fontStyle: opts.bold === false ? "normal" : "bold",
      align: opts.align ?? "left",
      wordWrap: opts.wrap ? { width: opts.wrap } : undefined,
      resolution: TEXT_RES,
    });
    const [ox, oy] = opts.origin ?? [0, 0];
    return t.setOrigin(ox, oy);
  }

  private createHUD() {
    const { W } = this;
    const depth = 20;

    const panel = this.add.graphics().setDepth(depth);
    panel.fillStyle(C.ink, 0.88);
    panel.fillRoundedRect(12, 8, W - 24, 50, 14);

    for (let i = 0; i < MAX_LIVES; i++) {
      this.hearts.push(this.add.image(42 + i * 36, 33, "heart").setDepth(depth + 1));
    }

    this.add
      .image(168, 33, "star")
      .setScale(0.62)
      .setDepth(depth + 1);
    this.scoreText = this.text(188, 33, "0", 22, C.surface, { origin: [0, 0.5] }).setDepth(
      depth + 1,
    );

    this.timeText = this.text(330, 33, `${GAME_SECONDS} dtk`, 17, C.surface, {
      origin: [0, 0.5],
    }).setDepth(depth + 1);
    this.timeBar = this.add.graphics().setDepth(depth + 1);

    // Indikator perisai aktif
    const shieldIcon = this.add.image(0, 0, "shield").setScale(0.5);
    this.shieldHudText = this.text(18, 0, "", 17, C.primaryLight, { origin: [0, 0.5] });
    this.shieldHud = this.add
      .container(640, 33, [shieldIcon, this.shieldHudText])
      .setDepth(depth + 1)
      .setVisible(false);

    // Meteran ulti
    this.ultIcon = this.add
      .image(734, 33, "ulti")
      .setScale(0.5)
      .setDepth(depth + 1);
    this.ultLabel = this.text(ULT_BAR.x, 23, "ULTI 0%", 12, C.border, {
      origin: [0, 0.5],
    }).setDepth(depth + 1);
    this.ultBar = this.add.graphics().setDepth(depth + 1);

    // Tombol jeda (target sentuh besar)
    const pause = this.add.container(W - 46, 33).setDepth(depth + 1);
    const pauseBg = this.add.circle(0, 0, 21, C.inkSoft, 1).setStrokeStyle(2, C.subtle, 1);
    const barA = this.add.rectangle(-5, 0, 5, 16, C.surface, 1);
    const barB = this.add.rectangle(5, 0, 5, 16, C.surface, 1);
    pause.add([pauseBg, barA, barB]);
    pause.setSize(52, 52).setInteractive({ useHandCursor: true });
    pause.on("pointerdown", () => {
      if (this.state === "playing" || this.state === "paused") this.togglePause();
    });

    // Petunjuk keyboard (hanya desktop)
    if (!this.sys.game.device.input.touch) {
      this.text(
        this.W / 2,
        this.H - 17,
        "WASD / Panah: bergerak  •  SPACE: tembak  •  Q / SHIFT: ulti  •  P: jeda",
        14,
        C.inkSoft,
        {
          origin: [0.5, 0.5],
          bold: false,
        },
      ).setDepth(4);
    }

    this.refreshHUD();
  }

  private refreshHUD() {
    this.hearts.forEach((heart, i) => heart.setTexture(i < this.lives ? "heart" : "heart-empty"));
    this.scoreText.setText(this.score.toLocaleString("id-ID"));
    this.timeText.setText(`${Math.max(this.timeLeft, 0)} dtk`);

    const ratio = Phaser.Math.Clamp(this.timeLeft / GAME_SECONDS, 0, 1);
    const low = this.timeLeft <= 10;
    this.timeBar.clear();
    this.timeBar.fillStyle(C.inkSoft, 1);
    this.timeBar.fillRoundedRect(410, 27, 200, 12, 6);
    this.timeBar.lineStyle(1.5, C.subtle, 1);
    this.timeBar.strokeRoundedRect(410, 27, 200, 12, 6);
    if (ratio > 0) {
      this.timeBar.fillStyle(low ? C.accentLight : C.primary, 1);
      this.timeBar.fillRoundedRect(410, 27, Math.max(12, 200 * ratio), 12, 6);
    }

    this.shieldHud.setVisible(this.shieldLeft > 0);
    if (this.shieldLeft > 0) this.shieldHudText.setText(`${Math.ceil(this.shieldLeft)} dtk`);

    this.refreshUltHUD();
  }

  private refreshUltHUD() {
    const ratio = Phaser.Math.Clamp(this.ultCharge / ULT_MAX, 0, 1);
    const ready = ratio >= 1;
    const { x, y, w, h } = ULT_BAR;

    this.ultBar.clear();
    this.ultBar.fillStyle(C.inkSoft, 1);
    this.ultBar.fillRoundedRect(x, y, w, h, h / 2);
    this.ultBar.lineStyle(1.5, ready ? C.accentLight : C.subtle, 1);
    this.ultBar.strokeRoundedRect(x, y, w, h, h / 2);
    if (ratio > 0) {
      this.ultBar.fillStyle(ready ? C.accentLight : C.secondaryLight, 1);
      this.ultBar.fillRoundedRect(x, y, Math.max(h, w * ratio), h, h / 2);
    }

    const hint = this.touchEnabled ? "" : " (Q)";
    this.ultLabel.setText(ready ? `ULTI SIAP!${hint}` : `ULTI ${Math.floor(ratio * 100)}%`);
    this.ultLabel.setColor(cssColor(ready ? C.accentLight : C.border));
    this.ultIcon.setAlpha(ready ? 1 : 0.55);

    // Ikon berdenyut saat siap (tidak berjalan jika pengguna mengurangi animasi)
    if (ready && !this.ultPulse && !this.reduceMotion) {
      this.ultPulse = this.tweens.add({
        targets: this.ultIcon,
        scale: 0.66,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    } else if (!ready && this.ultPulse) {
      this.ultPulse.stop();
      this.ultPulse = null;
      this.ultIcon.setScale(0.5);
    }

    if (this.ultBtnG) this.drawUltButton(ratio, ready);
  }

  private drawUltButton(ratio: number, ready: boolean) {
    const g = this.ultBtnG;
    g.clear();
    if (ready) {
      g.fillStyle(C.ink, 1);
      g.fillCircle(0, 5, 38);
      g.fillStyle(C.accentLight, 1);
      g.fillCircle(0, 0, 38);
    } else {
      g.fillStyle(C.ink, 0.45);
      g.fillCircle(0, 0, 38);
    }
    g.lineStyle(4, C.ink, 1);
    g.strokeCircle(0, 0, 38);

    if (!ready && ratio > 0) {
      g.lineStyle(6, C.accentLight, 1);
      g.beginPath();
      g.arc(0, 0, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio, false);
      g.strokePath();
    }
    this.ultBtnIcon.setAlpha(ready ? 1 : 0.6);
  }

  /* ---------------------------------------------------------------- */
  /* Input: keyboard & sentuh                                          */
  /* ---------------------------------------------------------------- */

  private setupKeyboard() {
    const kb = this.input.keyboard;
    if (!kb) return;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.cursors = kb.createCursorKeys();
    this.keys = {
      w: kb.addKey(K.W),
      a: kb.addKey(K.A),
      s: kb.addKey(K.S),
      d: kb.addKey(K.D),
      space: kb.addKey(K.SPACE),
      r: kb.addKey(K.R),
      p: kb.addKey(K.P),
      esc: kb.addKey(K.ESC),
      enter: kb.addKey(K.ENTER),
      q: kb.addKey(K.Q),
      shift: kb.addKey(K.SHIFT),
    };
  }

  private justDown(key?: Phaser.Input.Keyboard.Key) {
    return key ? Phaser.Input.Keyboard.JustDown(key) : false;
  }

  private handleMetaKeys() {
    if (!this.keys) return;
    const { space, enter, r, p, esc } = this.keys;

    if (this.state === "ready" && (this.justDown(space) || this.justDown(enter))) {
      this.startGame();
    } else if (
      (this.state === "playing" || this.state === "paused") &&
      (this.justDown(p) || this.justDown(esc))
    ) {
      this.togglePause();
    } else if (this.state === "over" && (this.justDown(r) || this.justDown(enter))) {
      this.scene.restart();
    }
  }

  private createTouchControls() {
    const { W, H } = this;
    this.joyBase = this.add
      .circle(0, 0, JOY_RADIUS, C.ink, 0.14)
      .setStrokeStyle(3, C.ink, 0.45)
      .setDepth(30);
    this.joyKnob = this.add
      .circle(0, 0, 28, C.primary, 0.95)
      .setStrokeStyle(3, C.ink, 1)
      .setDepth(31);
    this.placeJoystick(120, H - 118);

    const disc = this.add.circle(0, 0, 46, C.primary, 0.92).setStrokeStyle(4, C.ink, 1);
    const icon = this.add.image(0, 0, "bubble").setScale(2);
    this.fireButton = this.add.container(W - 104, H - 112, [disc, icon]).setDepth(30);

    // Tombol ulti: interaktif, sehingga sentuhan di sini tidak ikut menembak
    this.ultBtnG = this.add.graphics();
    this.ultBtnIcon = this.add.image(0, 0, "ulti").setScale(0.78);
    this.ultBtn = this.add.container(W - 214, H - 96, [this.ultBtnG, this.ultBtnIcon]).setDepth(30);
    this.ultBtn.setSize(84, 84).setInteractive({ useHandCursor: true });
    this.ultBtn.on("pointerdown", () => this.castUlti());

    this.touchEnabled = this.sys.game.device.input.touch;
    this.setTouchUiVisible(this.touchEnabled);
    this.refreshHUD();
  }

  private setTouchUiVisible(visible: boolean) {
    this.joyBase.setVisible(visible);
    this.joyKnob.setVisible(visible);
    this.fireButton.setVisible(visible);
    this.ultBtn.setVisible(visible);
  }

  private placeJoystick(x: number, y: number) {
    this.joy.baseX = x;
    this.joy.baseY = y;
    this.joyBase.setPosition(x, y);
    this.joyKnob.setPosition(x, y);
  }

  private setupPointer() {
    this.input.on(
      "pointerdown",
      (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
        if (!pointer.wasTouch || this.state !== "playing" || over.length > 0) return;

        if (!this.touchEnabled) {
          this.touchEnabled = true;
          this.setTouchUiVisible(true);
          this.refreshHUD();
        }

        if (pointer.x < this.W * 0.5 && this.joy.id === -1 && pointer.y > HUD_HEIGHT) {
          this.joy.id = pointer.id;
          this.placeJoystick(
            Phaser.Math.Clamp(pointer.x, JOY_RADIUS + 16, this.W * 0.5 - 24),
            Phaser.Math.Clamp(pointer.y, HUD_HEIGHT + JOY_RADIUS, this.H - JOY_RADIUS - 12),
          );
          this.joyBase.setAlpha(1);
        } else if (pointer.x >= this.W * 0.5 && this.fireId === -1) {
          this.fireId = pointer.id;
          this.touchFiring = true;
          this.fireButton.setScale(0.9);
        }
      },
    );

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joy.id) this.updateJoystick(pointer);
    });

    const release = (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.joy.id) this.resetJoystick();
      if (pointer.id === this.fireId) {
        this.fireId = -1;
        this.touchFiring = false;
        this.fireButton.setScale(1);
      }
    };
    this.input.on("pointerup", release);
    this.input.on("pointerupoutside", release);
  }

  private updateJoystick(pointer: Phaser.Input.Pointer) {
    const dx = pointer.x - this.joy.baseX;
    const dy = pointer.y - this.joy.baseY;
    const len = Math.hypot(dx, dy);
    if (len < 1) {
      this.joy.vec.set(0, 0);
      this.joyKnob.setPosition(this.joy.baseX, this.joy.baseY);
      return;
    }
    const clamped = Math.min(len, JOY_RADIUS);
    const magnitude = clamped / JOY_RADIUS;
    this.joyKnob.setPosition(
      this.joy.baseX + (dx / len) * clamped,
      this.joy.baseY + (dy / len) * clamped,
    );
    if (magnitude < 0.14) this.joy.vec.set(0, 0);
    else this.joy.vec.set((dx / len) * magnitude, (dy / len) * magnitude);
  }

  private resetJoystick() {
    this.joy.id = -1;
    this.joy.vec.set(0, 0);
    this.placeJoystick(120, this.H - 118);
    this.joyBase.setAlpha(0.8);
  }

  private resetTouchState() {
    this.resetJoystick();
    this.fireId = -1;
    this.touchFiring = false;
    this.fireButton.setScale(1);
  }

  /* ---------------------------------------------------------------- */
  /* Alur permainan                                                    */
  /* ---------------------------------------------------------------- */

  private startGame() {
    if (this.state !== "ready") return;
    this.clearOverlay();
    this.state = "playing";

    this.time.addEvent({ delay: 1000, loop: true, callback: this.tick, callbackScope: this });
    this.time.delayedCall(500, () => this.scheduleGerm());
    this.time.delayedCall(2200, () => this.scheduleItem());
  }

  private tick() {
    if (this.state !== "playing") return;
    this.timeLeft -= 1;
    this.refreshHUD();
    if (this.timeLeft <= 0) this.finish(true);
  }

  private togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      this.physics.pause();
      this.time.paused = true;
      this.tweens.pauseAll(); // gelombang ulti dan efek lain ikut berhenti
      this.resetTouchState();
      this.showPauseOverlay();
    } else if (this.state === "paused") {
      this.clearOverlay();
      this.state = "playing";
      this.physics.resume();
      this.time.paused = false;
      this.tweens.resumeAll();
    }
  }

  private finish(won: boolean) {
    if (this.state === "over") return;
    this.state = "over";
    this.physics.pause();
    this.resetTouchState();
    this.stopUlti();
    this.player.setVelocity(0, 0);
    this.player.setAlpha(1);
    this.shieldRing.setVisible(false);

    this.game.events.emit("shooter:finish", {
      score: this.score,
      defeated: this.defeated,
      livesLeft: this.lives,
      ultsUsed: this.ultsUsed,
      won,
    });

    this.time.delayedCall(450, () => this.showResultOverlay(won));
  }

  /* ---------------------------------------------------------------- */
  /* Pemain & tembakan                                                 */
  /* ---------------------------------------------------------------- */

  private movePlayer() {
    let vx = 0;
    let vy = 0;

    if (this.joy.id !== -1) {
      vx = this.joy.vec.x;
      vy = this.joy.vec.y;
    } else {
      if (this.cursors?.left.isDown || this.keys?.a.isDown) vx -= 1;
      if (this.cursors?.right.isDown || this.keys?.d.isDown) vx += 1;
      if (this.cursors?.up.isDown || this.keys?.w.isDown) vy -= 1;
      if (this.cursors?.down.isDown || this.keys?.s.isDown) vy += 1;
      if (vx !== 0 || vy !== 0) {
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
      }
    }

    this.player.setVelocity(vx * PLAYER_SPEED, vy * PLAYER_SPEED);
  }

  private handleShooting(delta: number) {
    this.fireCooldown -= delta;
    const wantsFire = this.keys?.space.isDown === true || this.touchFiring;
    if (wantsFire && this.fireCooldown <= 0) {
      this.shootBubble();
      this.fireCooldown = FIRE_INTERVAL;
    }
  }

  private shootBubble() {
    const bubble = this.bubbles.create(
      this.player.x,
      this.player.y - 30,
      "bubble",
    ) as Phaser.Physics.Arcade.Sprite;
    bubble.setCircle(7, 3, 3);
    bubble.setDepth(4);
    bubble.setVelocityY(-540);
  }

  private updateStatusTimers(delta: number) {
    // Kebal sesaat. Kedip ≈ 2,5 kali/detik, aman dari batas 3 kedip/detik.
    if (this.invulnLeft > 0) {
      this.invulnLeft = Math.max(0, this.invulnLeft - delta);
      this.player.setAlpha(Math.floor(this.invulnLeft / 200) % 2 === 0 ? 0.45 : 1);
      if (this.invulnLeft === 0) this.player.setAlpha(1);
    }

    if (this.shieldLeft > 0) {
      this.shieldLeft = Math.max(0, this.shieldLeft - delta / 1000);
      this.shieldRing.setVisible(true).setPosition(this.player.x, this.player.y);
      const ending = this.shieldLeft < 1.5;
      this.shieldRing.setAlpha(
        ending ? (Math.floor(this.shieldLeft * 2.5) % 2 === 0 ? 0.45 : 1) : 1,
      );
      this.refreshHUD();
      if (this.shieldLeft === 0) this.shieldRing.setVisible(false);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Ulti: Gelombang Bersih                                            */
  /* ---------------------------------------------------------------- */

  private addCharge(amount: number) {
    if (amount <= 0 || this.ultCharge >= ULT_MAX) return;
    this.ultCharge = Math.min(ULT_MAX, this.ultCharge + amount);

    if (this.ultCharge >= ULT_MAX) {
      this.popRing(this.player.x, this.player.y, C.accentLight);
      this.floatText(this.player.x, this.player.y - 56, "ULTI SIAP!", C.ink);
    }
    this.refreshUltHUD();
  }

  private castUlti() {
    if (this.state !== "playing" || this.ultCharge < ULT_MAX || this.ultTween) return;

    this.ultCharge = 0;
    this.ultsUsed += 1;
    this.invulnLeft = Math.max(this.invulnLeft, ULT_INVULN_MS);
    this.refreshUltHUD();

    const { x, y } = this.player;
    const maxR = Math.hypot(Math.max(x, this.W - x), Math.max(y, this.H - y)) + 60;

    const wave = this.add
      .circle(x, y, 12, C.secondaryLight, 0.2)
      .setStrokeStyle(8, C.secondaryStrong, 1)
      .setDepth(12);
    const inner = this.add
      .circle(x, y, 8, C.accentLight, 0)
      .setStrokeStyle(5, C.accentLight, 1)
      .setDepth(12);
    this.ultObjects = [wave, inner];

    // Satu kilatan dan satu getaran per ulti; dimatikan jika pengguna mengurangi animasi
    if (!this.reduceMotion) {
      this.cameras.main.flash(140, 255, 255, 255);
      this.cameras.main.shake(180, 0.006);
    }
    this.floatText(this.W / 2, HUD_HEIGHT + 54, "Gelombang Bersih!", C.secondaryStrong);

    const proxy = { r: 12 };
    this.ultTween = this.tweens.add({
      targets: proxy,
      r: maxR,
      duration: this.reduceMotion ? 350 : 750,
      ease: "Cubic.easeOut",
      onUpdate: () => {
        if (this.state !== "playing") return;
        wave.setRadius(proxy.r);
        inner.setRadius(Math.max(8, proxy.r * 0.72));
        const fade = 1 - (proxy.r / maxR) * 0.65;
        wave.setAlpha(fade);
        inner.setAlpha(fade);

        this.germs.getChildren().forEach((o) => {
          const germ = o as Phaser.Physics.Arcade.Sprite;
          if (!germ.active) return;
          const radius = (germ.getData("radius") as number) ?? 20;
          if (Phaser.Math.Distance.Between(x, y, germ.x, germ.y) <= proxy.r + radius * 0.5) {
            this.defeatGerm(germ, (germ.getData("points") as number) ?? 5, false);
          }
        });
      },
      onComplete: () => this.stopUlti(),
    });
  }

  private stopUlti() {
    this.ultTween?.stop();
    this.ultTween = null;
    this.ultObjects.forEach((obj) => obj.destroy());
    this.ultObjects = [];
  }

  /* ---------------------------------------------------------------- */
  /* Spawn                                                             */
  /* ---------------------------------------------------------------- */

  private elapsed() {
    return GAME_SECONDS - this.timeLeft;
  }

  private scheduleGerm() {
    if (this.state === "over") return;
    const delay = Math.max(430, 950 - this.elapsed() * 11);
    this.time.delayedCall(delay, () => {
      if (this.state === "over") return;
      this.spawnGerm();
      this.scheduleGerm();
    });
  }

  private spawnGerm() {
    const roll = Math.random();
    const kind = roll < 0.3 ? GERM_KINDS[0] : roll < 0.78 ? GERM_KINDS[1] : GERM_KINDS[2];
    const x = Phaser.Math.Between(50, this.W - 50);
    const germ = this.germs.create(x, -50, kind.key) as Phaser.Physics.Arcade.Sprite;
    const r = kind.radius * 0.92;
    const half = germ.width / 2;

    germ.setCircle(r, half - r, half - r);
    germ.setDepth(4);
    germ.setData({ hp: kind.hp, points: kind.points, charge: kind.charge, radius: kind.radius });

    const boost = this.elapsed() * 1.4;
    germ.setVelocity(
      Phaser.Math.Between(-50, 50),
      Phaser.Math.Between(kind.speed[0], kind.speed[1]) + boost,
    );
    germ.setAngularVelocity(Phaser.Math.Between(-45, 45));
  }

  private scheduleItem() {
    if (this.state === "over") return;
    this.time.delayedCall(Phaser.Math.Between(2200, 3400), () => {
      if (this.state === "over") return;
      this.spawnPickup();
      this.scheduleItem();
    });
  }

  private spawnPickup() {
    const shieldOnScreen = this.pickups.getChildren().some((o) => o.getData("kind") === "shield");
    const wantShield = Math.random() < 0.3 && this.shieldLeft <= 0 && !shieldOnScreen;
    const kind = wantShield ? "shield" : "star";
    const x = Phaser.Math.Between(50, this.W - 50);
    const pickup = this.pickups.create(x, -30, kind) as Phaser.Physics.Arcade.Sprite;

    if (kind === "star") pickup.setCircle(18, 4, 4);
    else pickup.setCircle(20, 4, 7);

    pickup.setDepth(3);
    pickup.setData("kind", kind);
    pickup.setVelocityY(105);
    if (!this.reduceMotion) {
      this.tweens.add({
        targets: pickup,
        scale: 1.1,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }
  }

  private recycleObjects() {
    this.bubbles.getChildren().forEach((o) => {
      const b = o as Phaser.Physics.Arcade.Sprite;
      if (b.y < HUD_HEIGHT - 30) b.destroy();
    });

    this.germs.getChildren().forEach((o) => {
      const g = o as Phaser.Physics.Arcade.Sprite;
      const body = g.body as Phaser.Physics.Arcade.Body;
      const r = (g.getData("radius") as number) ?? 20;
      if (g.y > this.H + 60) g.destroy();
      else if ((g.x < r && body.velocity.x < 0) || (g.x > this.W - r && body.velocity.x > 0)) {
        body.setVelocityX(-body.velocity.x);
      }
    });

    this.pickups.getChildren().forEach((o) => {
      const p = o as Phaser.Physics.Arcade.Sprite;
      if (p.y > this.H + 40) p.destroy();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Tabrakan                                                          */
  /* ---------------------------------------------------------------- */

  private hitGerm: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (bubbleObj, germObj) => {
    const bubble = bubbleObj as Phaser.Physics.Arcade.Sprite;
    const germ = germObj as Phaser.Physics.Arcade.Sprite;
    if (!bubble.active || !germ.active || this.state !== "playing") return;

    bubble.destroy();
    const hp = (germ.getData("hp") as number) - 1;
    germ.setData("hp", hp);

    if (hp > 0) {
      germ.setTintFill(C.surface);
      this.time.delayedCall(90, () => germ.active && germ.clearTint());
      return;
    }

    this.defeatGerm(germ, (germ.getData("points") as number) ?? 5, true);
  };

  /** charge = false untuk kuman yang disapu ulti (tidak mengisi meteran ulti) */
  private defeatGerm(germ: Phaser.Physics.Arcade.Sprite, points: number, charge: boolean) {
    const { x, y } = germ;
    const gain = (germ.getData("charge") as number) ?? 0;
    germ.destroy();
    this.defeated += 1;
    this.score += points;
    this.popRing(x, y, C.secondaryLight);
    this.floatText(x, y - 10, `+${points}`, C.ink);
    if (charge) this.addCharge(gain);
    this.refreshHUD();
  }

  private hitPlayer: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (_playerObj, germObj) => {
    const germ = germObj as Phaser.Physics.Arcade.Sprite;
    if (!germ.active || this.state !== "playing") return;

    // Perisai menangkis kuman
    if (this.shieldLeft > 0) {
      this.defeatGerm(germ, (germ.getData("points") as number) ?? 5, true);
      return;
    }
    if (this.invulnLeft > 0) return;

    germ.destroy();
    this.lives -= 1;
    this.invulnLeft = INVULN_MS;
    this.refreshHUD();
    this.popRing(this.player.x, this.player.y, C.dangerLight);

    if (!this.reduceMotion) this.cameras.main.shake(120, 0.004);
    this.damageFlash.setAlpha(0.22);
    this.tweens.add({ targets: this.damageFlash, alpha: 0, duration: 320 });

    if (this.lives <= 0) this.finish(false);
  };

  private collectPickup: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _playerObj,
    itemObj,
  ) => {
    const item = itemObj as Phaser.Physics.Arcade.Sprite;
    if (!item.active || this.state !== "playing") return;

    const kind = item.getData("kind") as "star" | "shield";
    const { x, y } = item;
    item.destroy();

    if (kind === "star") {
      this.score += 10;
      this.popRing(x, y, C.accentLight);
      this.floatText(x, y - 10, "+10", C.ink);
      this.addCharge(ULT_STAR_CHARGE);
    } else {
      this.shieldLeft = SHIELD_SECONDS;
      this.score += 5;
      this.popRing(x, y, C.primaryLight);
      this.floatText(x, y - 10, "Perisai!", C.primaryDark);
      this.addCharge(ULT_SHIELD_CHARGE);
    }
    this.refreshHUD();
  };

  /* ---------------------------------------------------------------- */
  /* Efek ringan                                                       */
  /* ---------------------------------------------------------------- */

  private popRing(x: number, y: number, color: number) {
    const ring = this.add.circle(x, y, 14, color, 0.25).setStrokeStyle(4, color, 1).setDepth(8);
    this.tweens.add({
      targets: ring,
      scale: this.reduceMotion ? 1.4 : 2.4,
      alpha: 0,
      duration: 300,
      onComplete: () => ring.destroy(),
    });
  }

  private floatText(x: number, y: number, label: string, color: number) {
    const t = this.text(x, y, label, 20, color, { origin: [0.5, 0.5] }).setDepth(9);
    t.setStroke(cssColor(C.surface), 5);
    this.tweens.add({
      targets: t,
      y: y - 38,
      alpha: 0,
      duration: 700,
      ease: "Cubic.easeOut",
      onComplete: () => t.destroy(),
    });
  }

  /* ---------------------------------------------------------------- */
  /* Overlay: mulai, jeda, hasil                                       */
  /* ---------------------------------------------------------------- */

  private clearOverlay() {
    this.overlay?.destroy(true);
    this.overlay = null;
  }

  private newOverlay() {
    this.clearOverlay();
    const c = this.add.container(0, 0).setDepth(50);
    const dim = this.add
      .rectangle(this.W / 2, this.H / 2, this.W, this.H, C.ink, 0.58)
      .setInteractive();
    c.add(dim);
    this.overlay = c;
    return c;
  }

  private panel(c: Phaser.GameObjects.Container, width: number, height: number) {
    const x = (this.W - width) / 2;
    const y = (this.H - height) / 2;
    const g = this.add.graphics();
    g.fillStyle(C.ink, 1);
    g.fillRoundedRect(x, y + 7, width, height, 24);
    g.fillStyle(C.surface, 1);
    g.fillRoundedRect(x, y, width, height, 24);
    g.lineStyle(4, C.ink, 1);
    g.strokeRoundedRect(x, y, width, height, 24);
    c.add(g);
    return { x, y };
  }

  private button(
    parent: Phaser.GameObjects.Container,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    kind: "primary" | "secondary",
    onClick: () => void,
  ) {
    const btn = this.add.container(x, y);
    const g = this.add.graphics();
    const text = this.text(0, 0, label, 20, kind === "primary" ? C.ink : C.secondaryStrong, {
      origin: [0.5, 0.5],
    });

    const draw = (state: "idle" | "hover" | "down") => {
      const top = state === "down" ? 4 : 0;
      const face =
        kind === "primary"
          ? state === "down"
            ? C.primaryPressed
            : state === "hover"
              ? C.primaryHover
              : C.primary
          : state === "down"
            ? C.secondaryLight
            : state === "hover"
              ? C.secondaryPale
              : C.surface;
      g.clear();
      g.fillStyle(kind === "primary" ? C.primaryDark : C.secondaryLight, 1);
      g.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 16);
      g.fillStyle(face, 1);
      g.fillRoundedRect(-w / 2, -h / 2 + top, w, h, 16);
      if (kind === "secondary") {
        g.lineStyle(3, C.secondaryStrong, 1);
        g.strokeRoundedRect(-w / 2, -h / 2 + top, w, h, 16);
      }
      text.setY(top);
    };
    draw("idle");

    btn.add([g, text]);
    btn.setSize(w, h + 6).setInteractive({ useHandCursor: true });
    btn.on("pointerover", () => draw("hover"));
    btn.on("pointerout", () => draw("idle"));
    btn.on("pointerdown", () => draw("down"));
    btn.on("pointerup", () => {
      draw("hover");
      onClick();
    });
    parent.add(btn);
    return btn;
  }

  private showStartOverlay() {
    const c = this.newOverlay();
    const w = 660;
    const h = 480;
    const { x, y } = this.panel(c, w, h);
    const cx = this.W / 2;

    c.add(this.text(cx, y + 40, "Misi Lawan Kuman", 32, C.ink, { origin: [0.5, 0.5] }));
    c.add(
      this.text(cx, y + 72, "Lindungi dirimu, tembak kuman, dan kumpulkan bintang!", 16, C.muted, {
        origin: [0.5, 0.5],
        bold: false,
      }),
    );

    const rows: { key: string; scale: number; label: string }[] = [
      {
        key: "germ-m",
        scale: 0.8,
        label: "Kuman: tembak dengan gelembung. Jangan sampai menabrakmu.",
      },
      { key: "star", scale: 0.85, label: "Bintang: kumpulkan untuk +10 poin dan mengisi ulti." },
      { key: "shield", scale: 0.8, label: `Perisai: kebal selama ${SHIELD_SECONDS} detik.` },
      {
        key: "ulti",
        scale: 0.8,
        label: "Ulti: isi meteran, lalu sapu bersih semua kuman di layar.",
      },
    ];
    rows.forEach((row, i) => {
      const ry = y + 120 + i * 50;
      c.add(this.add.image(x + 64, ry, row.key).setScale(row.scale));
      c.add(
        this.text(x + 108, ry, row.label, 17, C.ink, {
          origin: [0, 0.5],
          bold: false,
          wrap: w - 150,
        }),
      );
    });

    const touch = this.sys.game.device.input.touch;
    c.add(
      this.text(
        cx,
        y + 336,
        touch
          ? "Geser di sisi kiri untuk bergerak. Tahan di sisi kanan untuk menembak. Ketuk tombol petir untuk ulti."
          : "WASD / Panah: bergerak  •  SPACE: tembak  •  Q / SHIFT: ulti  •  P: jeda",
        15,
        C.muted,
        { origin: [0.5, 0.5], bold: false, align: "center", wrap: w - 80 },
      ),
    );

    c.add(
      this.text(
        cx,
        y + 376,
        "Kuman hanyalah metafora risiko di dalam game, bukan gambaran pasien.",
        13,
        C.subtle,
        {
          origin: [0.5, 0.5],
          bold: false,
          align: "center",
          wrap: w - 80,
        },
      ),
    );

    if (typeof window !== "undefined" && window.innerHeight > window.innerWidth) {
      c.add(
        this.text(
          cx,
          y + 402,
          "Putar ponselmu ke mode lanskap agar lebih nyaman.",
          14,
          C.secondaryStrong,
          {
            origin: [0.5, 0.5],
          },
        ),
      );
    }

    this.button(c, cx, y + h - 38, 240, 56, "Mulai", "primary", () => this.startGame());
  }

  private showPauseOverlay() {
    const c = this.newOverlay();
    const w = 460;
    const h = 300;
    const { y } = this.panel(c, w, h);
    const cx = this.W / 2;

    c.add(this.text(cx, y + 50, "Permainan dijeda", 30, C.ink, { origin: [0.5, 0.5] }));
    c.add(
      this.text(
        cx,
        y + 90,
        `Skor ${this.score.toLocaleString("id-ID")}  •  Nyawa ${this.lives}  •  ${this.timeLeft} dtk`,
        16,
        C.muted,
        {
          origin: [0.5, 0.5],
          bold: false,
        },
      ),
    );

    this.button(c, cx, y + 160, 260, 56, "Lanjutkan", "primary", () => this.togglePause());
    this.button(c, cx, y + 232, 260, 52, "Menu Utama", "secondary", () =>
      this.game.events.emit("shooter:exit"),
    );
  }

  private showResultOverlay(won: boolean) {
    const c = this.newOverlay();
    const w = 620;
    const h = 430;
    const { y } = this.panel(c, w, h);
    const cx = this.W / 2;

    const stars = this.score >= 150 ? 3 : this.score >= 80 ? 2 : 1;
    for (let i = 0; i < 3; i++) {
      const star = this.add.image(cx + (i - 1) * 74, y + 62, "star").setScale(1.45);
      if (i >= stars) star.setTint(C.border).setAlpha(0.9);
      c.add(star);
    }

    // Skor rendah tidak memakai merah dan tidak mempermalukan pemain
    c.add(
      this.text(
        cx,
        y + 132,
        won ? "Misi Selesai!" : "Ayo Coba Lagi!",
        32,
        won ? C.primaryDeep : C.secondaryStrong,
        {
          origin: [0.5, 0.5],
        },
      ),
    );
    c.add(
      this.text(
        cx,
        y + 172,
        won
          ? "Kamu berhasil menjaga lingkungan tetap aman. Hebat!"
          : "Setiap percobaan membuatmu makin jago. Kamu pasti bisa!",
        16,
        C.muted,
        { origin: [0.5, 0.5], bold: false, align: "center", wrap: w - 80 },
      ),
    );

    const stat = (label: string, value: string, px: number) => {
      c.add(this.text(px, y + 222, value, 30, C.ink, { origin: [0.5, 0.5] }));
      c.add(this.text(px, y + 252, label, 14, C.muted, { origin: [0.5, 0.5], bold: false }));
    };
    stat("Skor", this.score.toLocaleString("id-ID"), cx - 190);
    stat("Kuman dikalahkan", String(this.defeated), cx);
    stat("Ulti dipakai", String(this.ultsUsed), cx + 190);

    c.add(
      this.text(
        cx,
        y + 296,
        "Skor ini hanya untuk permainan, bukan penilaian kesehatan seseorang.",
        13,
        C.subtle,
        {
          origin: [0.5, 0.5],
          bold: false,
        },
      ),
    );

    this.button(c, cx - 140, y + h - 50, 240, 56, "Main Lagi", "primary", () =>
      this.scene.restart(),
    );
    this.button(c, cx + 140, y + h - 50, 240, 52, "Menu Utama", "secondary", () =>
      this.game.events.emit("shooter:exit"),
    );
  }
}
