import Phaser from "phaser";
import { GAME_COLORS } from "@/game/colors";

export default class ShooterScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
  };

  private bubbles!: Phaser.Physics.Arcade.Group;
  private germs!: Phaser.Physics.Arcade.Group;
  private items!: Phaser.Physics.Arcade.Group;

  private score = 0;
  private lives = 3;
  private timeLeft = 45;
  private gameOver = false;
  private lastShot = 0;

  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;

  constructor() {
    super("ShooterScene");
  }

  create() {
    this.score = 0;
    this.lives = 3;
    this.timeLeft = 45;
    this.gameOver = false;
    this.lastShot = 0;

    this.createTextures();
    this.createBackground();
    this.createPlayer();
    this.createGroups();
    this.createHUD();
    this.setupControls();
    this.setupCollisions();

    this.time.addEvent({
      delay: 900,
      loop: true,
      callback: this.spawnGerm,
      callbackScope: this,
    });

    this.time.addEvent({
      delay: 2500,
      loop: true,
      callback: this.spawnItem,
      callbackScope: this,
    });

    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: this.updateTimer,
      callbackScope: this,
    });
  }

  private createTextures() {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    // Karakter pemain.
    graphics.fillStyle(GAME_COLORS.primary);
    graphics.fillCircle(24, 24, 22);
    graphics.fillStyle(GAME_COLORS.surface);
    graphics.fillCircle(17, 20, 4);
    graphics.fillCircle(31, 20, 4);
    graphics.fillStyle(GAME_COLORS.ink);
    graphics.fillCircle(17, 20, 2);
    graphics.fillCircle(31, 20, 2);
    graphics.lineStyle(2, GAME_COLORS.ink);
    graphics.beginPath();
    graphics.arc(24, 24, 10, 0.25, Math.PI - 0.25, false);
    graphics.strokePath();
    graphics.generateTexture("player", 48, 48);
    graphics.clear();

    // Kuman kartun.
    graphics.fillStyle(GAME_COLORS.danger);
    graphics.fillCircle(20, 20, 15);

    graphics.lineStyle(3, GAME_COLORS.danger);
    [
      [20, 2, 20, 7],
      [20, 33, 20, 38],
      [2, 20, 7, 20],
      [33, 20, 38, 20],
      [7, 7, 11, 11],
      [29, 29, 33, 33],
      [7, 33, 11, 29],
      [29, 11, 33, 7],
    ].forEach(([x1, y1, x2, y2]) => {
      graphics.lineBetween(x1, y1, x2, y2);
    });

    graphics.fillStyle(GAME_COLORS.surface);
    graphics.fillCircle(15, 17, 3);
    graphics.fillCircle(25, 17, 3);
    graphics.fillStyle(GAME_COLORS.ink);
    graphics.fillCircle(15, 17, 1.5);
    graphics.fillCircle(25, 17, 1.5);
    graphics.generateTexture("germ", 40, 40);
    graphics.clear();

    // Gelembung peluru.
    graphics.fillStyle(GAME_COLORS.secondary, 0.85);
    graphics.fillCircle(8, 8, 7);
    graphics.lineStyle(2, GAME_COLORS.surface);
    graphics.strokeCircle(8, 8, 5);
    graphics.generateTexture("bubble", 16, 16);
    graphics.clear();

    // Item pencegahan.
    graphics.fillStyle(GAME_COLORS.accent);
    graphics.fillCircle(16, 16, 14);
    graphics.fillStyle(GAME_COLORS.surface);
    graphics.fillRect(13, 7, 6, 18);
    graphics.fillRect(7, 13, 18, 6);
    graphics.generateTexture("prevention-item", 32, 32);

    graphics.destroy();
  }

  private createBackground() {
    this.cameras.main.setBackgroundColor(GAME_COLORS.background);

    // Garis dekoratif agar arena tidak terlihat kosong.
    const decoration = this.add.graphics();
    decoration.lineStyle(1, GAME_COLORS.secondary, 0.1);

    for (let x = 20; x < 960; x += 40) {
      decoration.lineBetween(x, 0, x, 540);
    }

    for (let y = 20; y < 540; y += 40) {
      decoration.lineBetween(0, y, 960, y);
    }
  }

  private createPlayer() {
    this.player = this.physics.add.sprite(480, 455, "player");
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(2);
    this.player.setCircle(18, 6, 6);
  }

  private createGroups() {
    this.bubbles = this.physics.add.group({
      defaultKey: "bubble",
      maxSize: 30,
    });

    this.germs = this.physics.add.group({
      defaultKey: "germ",
      maxSize: 20,
    });

    this.items = this.physics.add.group({
      defaultKey: "prevention-item",
      maxSize: 10,
    });
  }

  private createHUD() {
    const style = {
      fontFamily: "Arial, sans-serif",
      fontSize: "18px",
      color: "#0f172a",
      fontStyle: "bold",
    };

    this.add
      .text(20, 18, "LASKAR ANTI KUMAN", {
        ...style,
        fontSize: "22px",
      })
      .setScrollFactor(0);

    this.scoreText = this.add.text(20, 55, "Skor: 0", style);
    this.livesText = this.add.text(250, 55, "Nyawa: 3", style);
    this.timerText = this.add.text(440, 55, "Waktu: 45s", style);

    this.add
      .text(20, 515, "WASD / Panah: bergerak  •  SPACE: gelembung", {
        ...style,
        fontSize: "14px",
        fontStyle: "normal",
        color: "#475569",
      })
      .setDepth(5);
  }

  private setupControls() {
    if (!this.input.keyboard) return;

    this.cursors = this.input.keyboard.createCursorKeys();

    this.keys = {
      w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
    };
  }

  private setupCollisions() {
    this.physics.add.overlap(this.bubbles, this.germs, this.hitGerm, undefined, this);

    this.physics.add.overlap(this.player, this.germs, this.hitPlayer, undefined, this);

    this.physics.add.overlap(this.player, this.items, this.collectItem, undefined, this);
  }

  update(time: number) {
    if (this.gameOver) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
        this.scene.restart();
      }
      return;
    }

    const speed = 240;
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.keys.a.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.keys.d.isDown) vx += 1;
    if (this.cursors.up.isDown || this.keys.w.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.keys.s.isDown) vy += 1;

    const direction = new Phaser.Math.Vector2(vx, vy).normalize();

    this.player.setVelocity(direction.x * speed, direction.y * speed);

    if (this.keys.space.isDown && time - this.lastShot >= 250) {
      this.shootBubble();
      this.lastShot = time;
    }

    this.germs.children.iterate((child) => {
      const germ = child as Phaser.Physics.Arcade.Sprite | null;

      if (germ?.active && germ.y > 560) {
        germ.destroy();
      }

      return true;
    });

    this.bubbles.children.iterate((child) => {
      const bubble = child as Phaser.Physics.Arcade.Sprite | null;

      if (bubble?.active && bubble.y < -20) {
        bubble.destroy();
      }

      return true;
    });

    this.items.children.iterate((child) => {
      const item = child as Phaser.Physics.Arcade.Sprite | null;

      if (item?.active && item.y > 560) {
        item.destroy();
      }

      return true;
    });
  }

  private shootBubble() {
    const bubble = this.bubbles.get(
      this.player.x,
      this.player.y - 25,
      "bubble",
    ) as Phaser.Physics.Arcade.Sprite | null;

    if (!bubble) return;

    bubble.setActive(true).setVisible(true);
    bubble.enableBody(true, this.player.x, this.player.y - 25, true, true);
    bubble.setVelocityY(-420);
  }

  private spawnGerm() {
    if (this.gameOver) return;

    const x = Phaser.Math.Between(35, 925);
    const germ = this.germs.get(x, -25, "germ") as Phaser.Physics.Arcade.Sprite | null;

    if (!germ) return;

    germ.enableBody(true, x, -25, true, true);
    germ.setActive(true).setVisible(true);
    germ.setVelocity(Phaser.Math.Between(-45, 45), Phaser.Math.Between(65, 120));
    germ.setAngularVelocity(Phaser.Math.Between(-60, 60));
  }

  private spawnItem() {
    if (this.gameOver) return;

    const x = Phaser.Math.Between(35, 925);
    const item = this.items.get(x, -20, "prevention-item") as Phaser.Physics.Arcade.Sprite | null;

    if (!item) return;

    item.enableBody(true, x, -20, true, true);
    item.setActive(true).setVisible(true);
    item.setVelocityY(100);
  }

  private hitGerm: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    bubbleObject,
    germObject,
  ) => {
    const bubble = bubbleObject as Phaser.Physics.Arcade.Sprite;
    const germ = germObject as Phaser.Physics.Arcade.Sprite;

    if (!bubble.active || !germ.active) return;

    bubble.destroy();
    germ.destroy();

    this.score += 5;
    this.updateHUD();
  };

  private hitPlayer: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _playerObject,
    germObject,
  ) => {
    const germ = germObject as Phaser.Physics.Arcade.Sprite;

    if (!germ.active || this.gameOver) return;

    germ.destroy();
    this.lives -= 1;
    this.updateHUD();

    this.cameras.main.shake(150, 0.004);

    if (this.lives <= 0) {
      this.endGame("Waktu bermain selesai!");
    }
  };

  private collectItem: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback = (
    _playerObject,
    itemObject,
  ) => {
    const item = itemObject as Phaser.Physics.Arcade.Sprite;

    if (!item.active) return;

    item.destroy();
    this.score += 10;
    this.updateHUD();
  };

  private updateTimer() {
    if (this.gameOver) return;

    this.timeLeft -= 1;
    this.updateHUD();

    if (this.timeLeft <= 0) {
      this.endGame("Misi selesai!");
    }
  }

  private updateHUD() {
    this.scoreText.setText(`Skor: ${this.score}`);
    this.livesText.setText(`Nyawa: ${this.lives}`);
    this.timerText.setText(`Waktu: ${this.timeLeft}s`);
  }

  private endGame(message: string) {
    if (this.gameOver) return;

    this.gameOver = true;
    this.physics.pause();

    this.germs.setVelocity(0, 0);
    this.bubbles.setVelocity(0, 0);
    this.items.setVelocity(0, 0);

    this.messageText = this.add
      .text(480, 235, `${message}\n\nSkor akhir: ${this.score}\nTekan R untuk bermain lagi`, {
        fontFamily: "Arial, sans-serif",
        fontSize: "25px",
        color: "#0f172a",
        fontStyle: "bold",
        align: "center",
        backgroundColor: "#ffffff",
        padding: { x: 24, y: 20 },
      })
      .setOrigin(0.5)
      .setDepth(10);
  }
}
