import * as Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG, type PlatformerInput } from "@/game/platformer/config";
import { preloadPlatformerAssets, registerPlatformerAnimations } from "@/game/platformer/assets";

type GameState = "ready" | "playing" | "paused" | "won" | "lost";

type PlatformRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type EnemyDefinition = {
  x: number;
  y: number;
  kind: "small" | "fast" | "spiky" | "armored";
  minX: number;
  maxX: number;
};

type ArcadeObject = Phaser.GameObjects.GameObject;

export default class PlatformerScene extends Phaser.Scene {
  private gameState: GameState = "ready";

  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private enemies!: Phaser.Physics.Arcade.Group;
  private projectiles!: Phaser.Physics.Arcade.Group;
  private pickups!: Phaser.Physics.Arcade.StaticGroup;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    x: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };

  private inputState: PlatformerInput = {
    left: false,
    right: false,
    jump: false,
    shoot: false,
    dash: false,
  };

  private previousJump = false;
  private previousDash = false;
  private previousShoot = false;

  private health: number = CFG.player.maxHealth;

  private score = 0;
  private knowledge = 0;
  private enemiesDefeated = 0;

  private invulnerability = 0;
  private dashRemaining = 0;
  private dashCooldown = 0;
  private shootCooldown = 0;

  private facing: -1 | 1 = 1;
  private checkpointReached = false;
  private lastCheckpointX = 120;

  private hud!: Phaser.GameObjects.Container;
  private statusText!: Phaser.GameObjects.Text;
  private healthText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private knowledgeText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private overlay!: Phaser.GameObjects.Container;

  private touchControls: Phaser.GameObjects.Container[] = [];
  private touchPointers = new Map<number, keyof PlatformerInput>();

  constructor() {
    super("PlatformerScene");
  }

  preload(): void {
    preloadPlatformerAssets(this);
  }

  create(): void {
    this.resetState();
    registerPlatformerAnimations(this);

    this.physics.world.setBounds(0, 0, CFG.worldWidth, CFG.height + 300);

    this.createBackground();
    this.createLevel();

    this.projectiles = this.physics.add.group({
      allowGravity: false,
    });

    this.createPlayer();
    this.createEnemies();
    this.createPickups();
    this.createExit();
    this.createHUD();
    this.createKeyboard();
    this.createTouchControls();
    this.createCollisions();
    this.createStartOverlay();

    this.cameras.main.setBounds(0, 0, CFG.worldWidth, CFG.height);

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    this.cameras.main.setDeadzone(240, 100);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
  }

  update(_time: number, delta: number): void {
    this.readKeyboard();

    if (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.p)) {
      if (this.gameState === "playing") {
        this.pauseGame();
      } else if (this.gameState === "paused") {
        this.resumeGame();
      }
    }

    if (this.gameState === "ready") {
      if (Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
        this.startGame();
      }

      return;
    }

    if (this.gameState === "won" || this.gameState === "lost") {
      if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
        this.scene.restart();
      }

      return;
    }

    if (this.gameState !== "playing") return;

    this.updateTimers(delta);
    this.handlePlayerInput();
    this.updateEnemies();
    this.updateProjectiles();
    this.updateAnimations();
    this.updateHUD();

    if (this.player.y > CFG.height + 180) {
      this.takeDamage(true);
    }

    if (this.health <= 0) {
      this.finishGame(false);
    }
  }

  private resetState(): void {
    this.gameState = "ready";
    this.health = CFG.player.maxHealth;
    this.score = 0;
    this.knowledge = 0;
    this.enemiesDefeated = 0;

    this.invulnerability = 0;
    this.dashRemaining = 0;
    this.dashCooldown = 0;
    this.shootCooldown = 0;

    this.facing = 1;
    this.checkpointReached = false;
    this.lastCheckpointX = 120;

    this.previousJump = false;
    this.previousDash = false;
    this.previousShoot = false;

    this.inputState = {
      left: false,
      right: false,
      jump: false,
      shoot: false,
      dash: false,
    };

    this.touchPointers.clear();
    this.touchControls = [];
  }

  private createBackground(): void {
    this.add
      .image(0, 0, "bg-sky")
      .setOrigin(0, 0)
      .setDisplaySize(CFG.worldWidth, CFG.height)
      .setScrollFactor(0.12)
      .setDepth(-20);

    this.add
      .image(0, 0, "bg-city")
      .setOrigin(0, 0)
      .setDisplaySize(CFG.worldWidth, CFG.height)
      .setScrollFactor(0.3)
      .setDepth(-19);

    this.add
      .image(0, 0, "bg-foreground")
      .setOrigin(0, 0)
      .setDisplaySize(CFG.worldWidth, CFG.height)
      .setScrollFactor(0.55)
      .setDepth(-18);
  }

  private createLevel(): void {
    this.platforms = this.physics.add.staticGroup();

    const platformRects: PlatformRect[] = [
      { x: 0, y: 470, width: 700, height: 70 },
      { x: 800, y: 470, width: 460, height: 70 },
      { x: 1360, y: 470, width: 520, height: 70 },
      { x: 1980, y: 470, width: 540, height: 70 },
      { x: 2610, y: 470, width: 590, height: 70 },

      { x: 430, y: 380, width: 180, height: 24 },
      { x: 700, y: 325, width: 150, height: 24 },
      { x: 990, y: 370, width: 180, height: 24 },
      { x: 1240, y: 315, width: 150, height: 24 },
      { x: 1510, y: 380, width: 190, height: 24 },
      { x: 1790, y: 325, width: 150, height: 24 },
      { x: 2110, y: 370, width: 180, height: 24 },
      { x: 2400, y: 310, width: 170, height: 24 },
      { x: 2700, y: 370, width: 180, height: 24 },
    ];

    for (const rect of platformRects) {
      const centerX = rect.x + rect.width / 2;
      const centerY = rect.y + rect.height / 2;

      const platform = this.add
        .rectangle(centerX, centerY, rect.width, rect.height, CFG.colors.ground)
        .setStrokeStyle(2, CFG.colors.ink, 0.5)
        .setDepth(1);

      this.physics.add.existing(platform, true);
      this.platforms.add(platform);

      this.add.rectangle(centerX, rect.y + 3, rect.width, 6, CFG.colors.groundTop).setDepth(2);
    }

    this.add.image(600, 285, "open-window").setDisplaySize(44, 56).setDepth(3);

    this.add.image(1120, 325, "mask-icon").setDisplaySize(40, 40).setDepth(3);

    this.add.image(1810, 278, "healthcare-sign").setDisplaySize(64, 48).setDepth(3);

    this.add.image(2310, 330, "community-support").setDisplaySize(56, 48).setDepth(3);

    this.add.image(2510, 265, "info-marker").setDisplaySize(38, 48).setDepth(3);

    this.add
      .text(560, 245, "Ventilasi membantu mengurangi risiko penularan.", {
        fontFamily: "Arial",
        fontSize: "13px",
        color: "#ffffff",
        backgroundColor: "#172033cc",
        padding: { x: 8, y: 5 },
        wordWrap: { width: 210 },
      })
      .setDepth(4);
  }

  private createPlayer(): void {
    this.player = this.physics.add.sprite(120, 380, "hero-idle");

    this.player
      .setDisplaySize(CFG.player.width, CFG.player.height)
      .setSize(42, 58)
      .setOffset(27, 28)
      .setCollideWorldBounds(false)
      .setDepth(10)
      .setGravityY(1500);

    this.player.play("hero-idle");

    this.physics.add.collider(this.player, this.platforms);
  }

  private createEnemies(): void {
    this.enemies = this.physics.add.group({
      allowGravity: true,
      immovable: false,
    });

    const definitions: EnemyDefinition[] = [
      { x: 520, y: 335, kind: "small", minX: 440, maxX: 630 },
      { x: 900, y: 420, kind: "fast", minX: 830, maxX: 1190 },
      { x: 1120, y: 330, kind: "spiky", minX: 1000, maxX: 1160 },
      { x: 1640, y: 420, kind: "armored", minX: 1400, maxX: 1830 },
      { x: 2190, y: 420, kind: "fast", minX: 2020, maxX: 2470 },
      { x: 2780, y: 330, kind: "spiky", minX: 2710, maxX: 2850 },
    ];

    for (const definition of definitions) {
      const enemy = this.enemies.create(
        definition.x,
        definition.y,
        `germ-${definition.kind}-move`,
      ) as Phaser.Physics.Arcade.Sprite;

      enemy
        .setDisplaySize(54, 54)
        .setSize(38, 38)
        .setOffset(29, 31)
        .setBounce(0)
        .setCollideWorldBounds(false)
        .setGravityY(1500)
        .setDepth(8);

      enemy.setData("kind", definition.kind);
      enemy.setData("hp", CFG.enemy.health);
      enemy.setData("minX", definition.minX);
      enemy.setData("maxX", definition.maxX);
      enemy.setData("direction", 1);
      enemy.setData("defeated", false);

      enemy.play(`germ-${definition.kind}-move`);

      this.physics.add.collider(enemy, this.platforms);
    }
  }

  private createPickups(): void {
    this.pickups = this.physics.add.staticGroup();

    const items = [
      { x: 350, y: 410, kind: "knowledge-token" },
      { x: 740, y: 280, kind: "energy" },
      { x: 1080, y: 330, kind: "health" },
      { x: 1460, y: 420, kind: "knowledge-token" },
      { x: 1740, y: 280, kind: "shield" },
      { x: 2050, y: 420, kind: "energy" },
      { x: 2450, y: 265, kind: "knowledge-token" },
      { x: 2840, y: 420, kind: "health" },
    ];

    for (const item of items) {
      const pickup = this.pickups.create(item.x, item.y, item.kind) as Phaser.Physics.Arcade.Image;

      pickup.setDisplaySize(30, 30).setDepth(5);
      pickup.setData("kind", item.kind);
      pickup.refreshBody();
    }
  }

  private createExit(): void {
    this.add.image(CFG.level.checkpointX, 410, "checkpoint").setDisplaySize(56, 64).setDepth(5);

    this.add.image(CFG.level.exitX, 390, "exit-gate").setDisplaySize(92, 140).setDepth(5);

    this.add
      .text(CFG.level.exitX - 80, 300, "GERBANG AKHIR", {
        fontFamily: "Arial",
        fontSize: "15px",
        color: "#ffffff",
        backgroundColor: "#172033cc",
        padding: { x: 8, y: 5 },
      })
      .setDepth(6);
  }

  private createCollisions(): void {
    this.physics.add.collider(this.projectiles, this.platforms, (object) => {
      (object as ArcadeObject).destroy();
    });

    this.physics.add.overlap(
      this.projectiles,
      this.enemies,
      (object1, object2) => {
        this.hitEnemy(object1 as ArcadeObject, object2 as ArcadeObject);
      },
      undefined,
      this,
    );

    this.physics.add.overlap(
      this.player,
      this.enemies,
      (object1, object2) => {
        this.hitPlayerFromEnemy(object1 as ArcadeObject, object2 as ArcadeObject);
      },
      undefined,
      this,
    );

    this.physics.add.overlap(
      this.player,
      this.pickups,
      (object1, object2) => {
        this.collectPickup(object1 as ArcadeObject, object2 as ArcadeObject);
      },
      undefined,
      this,
    );
  }

  private createHUD(): void {
    this.hud = this.add.container(0, 0).setDepth(100).setScrollFactor(0);

    const panel = this.add
      .rectangle(CFG.width / 2, 34, CFG.width - 24, 54, CFG.colors.ink, 0.9)
      .setStrokeStyle(1, CFG.colors.white, 0.2);

    this.healthText = this.add.text(28, 19, "", {
      fontFamily: "Arial",
      fontSize: "17px",
      color: "#ffffff",
      fontStyle: "bold",
    });

    this.scoreText = this.add.text(235, 19, "", {
      fontFamily: "Arial",
      fontSize: "17px",
      color: "#ffffff",
      fontStyle: "bold",
    });

    this.knowledgeText = this.add.text(420, 19, "", {
      fontFamily: "Arial",
      fontSize: "17px",
      color: "#fbbf24",
      fontStyle: "bold",
    });

    this.statusText = this.add.text(640, 19, "MISI: JELAJAHI LINGKUNGAN", {
      fontFamily: "Arial",
      fontSize: "14px",
      color: "#6ee7b7",
      fontStyle: "bold",
    });

    this.hud.add([panel, this.healthText, this.scoreText, this.knowledgeText, this.statusText]);

    this.messageText = this.add
      .text(CFG.width / 2, 105, "", {
        fontFamily: "Arial",
        fontSize: "18px",
        color: "#ffffff",
        backgroundColor: "#172033dd",
        padding: { x: 12, y: 8 },
        align: "center",
        wordWrap: { width: CFG.width - 48 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(110)
      .setAlpha(0);

    this.updateHUD();
  }

  private createKeyboard(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) return;

    this.cursors = keyboard.createCursorKeys();

    const K = Phaser.Input.Keyboard.KeyCodes;

    this.keys = {
      a: keyboard.addKey(K.A),
      d: keyboard.addKey(K.D),
      w: keyboard.addKey(K.W),
      space: keyboard.addKey(K.SPACE),
      x: keyboard.addKey(K.X),
      shift: keyboard.addKey(K.SHIFT),
      p: keyboard.addKey(K.P),
      r: keyboard.addKey(K.R),
      enter: keyboard.addKey(K.ENTER),
    };
  }

  private createTouchControls(): void {
    if (!this.sys.game.device.input.touch) return;

    const makeButton = (
      x: number,
      y: number,
      label: string,
      input: keyof PlatformerInput,
    ): void => {
      const container = this.add.container(x, y).setDepth(120).setScrollFactor(0);

      const circle = this.add.circle(0, 0, 30, CFG.colors.ink, 0.72);

      circle.setStrokeStyle(2, CFG.colors.white, 0.8);

      const text = this.add
        .text(0, 0, label, {
          fontFamily: "Arial",
          fontSize: "16px",
          color: "#ffffff",
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      container.add([circle, text]);
      container.setSize(68, 68);

      container.setInteractive(new Phaser.Geom.Circle(0, 0, 34), Phaser.Geom.Circle.Contains);

      container.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
        this.touchPointers.set(pointer.id, input);
        this.syncTouchInput();
        container.setScale(0.92);
      });

      const release = (pointer: Phaser.Input.Pointer): void => {
        if (this.touchPointers.get(pointer.id) !== input) return;

        this.touchPointers.delete(pointer.id);
        this.syncTouchInput();
        container.setScale(1);
      };

      container.on("pointerup", release);
      container.on("pointerupoutside", release);

      this.touchControls.push(container);
    };

    makeButton(45, CFG.height - 68, "◀", "left");
    makeButton(115, CFG.height - 68, "▶", "right");
    makeButton(CFG.width - 180, CFG.height - 68, "JUMP", "jump");
    makeButton(CFG.width - 105, CFG.height - 68, "FIRE", "shoot");
    makeButton(CFG.width - 45, CFG.height - 138, "DASH", "dash");
  }

  private syncTouchInput(): void {
    const inputs = [...this.touchPointers.values()];

    this.inputState.left = inputs.includes("left");
    this.inputState.right = inputs.includes("right");
    this.inputState.jump = inputs.includes("jump");
    this.inputState.shoot = inputs.includes("shoot");
    this.inputState.dash = inputs.includes("dash");
  }

  private readKeyboard(): void {
    if (!this.keys || !this.cursors) return;

    const touch = [...this.touchPointers.values()];

    this.inputState.left = this.keys.a.isDown || this.cursors.left.isDown || touch.includes("left");

    this.inputState.right =
      this.keys.d.isDown || this.cursors.right.isDown || touch.includes("right");

    this.inputState.jump =
      this.keys.w.isDown ||
      this.keys.space.isDown ||
      this.cursors.up.isDown ||
      this.cursors.space.isDown ||
      touch.includes("jump");

    this.inputState.shoot = this.keys.x.isDown || touch.includes("shoot");

    this.inputState.dash = this.keys.shift.isDown || touch.includes("dash");
  }

  private handlePlayerInput(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;

    const jumpPressed = this.inputState.jump && !this.previousJump;
    const dashPressed = this.inputState.dash && !this.previousDash;
    const shootPressed = this.inputState.shoot && !this.previousShoot;

    this.previousJump = this.inputState.jump;
    this.previousDash = this.inputState.dash;
    this.previousShoot = this.inputState.shoot;

    if (this.inputState.left) this.facing = -1;
    else if (this.inputState.right) this.facing = 1;

    if (dashPressed && this.dashCooldown <= 0) {
      this.dashRemaining = CFG.player.dashDuration;
      this.dashCooldown = CFG.player.dashCooldown;

      const trail = this.add
        .image(this.player.x, this.player.y, "dash-trail")
        .setDisplaySize(64, 64)
        .setDepth(9)
        .setAlpha(0.75);

      this.tweens.add({
        targets: trail,
        alpha: 0,
        duration: 250,
        onComplete: () => trail.destroy(),
      });

      this.player.play("hero-dash", true);
    }

    if (this.dashRemaining > 0) {
      body.setVelocityX(this.facing * CFG.player.dashSpeed);
    } else {
      let direction = 0;

      if (this.inputState.left) direction -= 1;
      if (this.inputState.right) direction += 1;

      body.setVelocityX(direction * CFG.player.speed);

      if (jumpPressed && onGround) {
        body.setVelocityY(CFG.player.jumpVelocity);
      }
    }

    if (shootPressed && this.shootCooldown <= 0) {
      this.shoot();
    }

    if (this.player.x >= CFG.level.checkpointX && !this.checkpointReached) {
      this.activateCheckpoint();
    }

    if (this.player.x >= CFG.level.exitX - 45) {
      this.finishGame(true);
    }
  }

  private shoot(): void {
    this.shootCooldown = CFG.projectile.cooldown;

    const projectile = this.projectiles.create(
      this.player.x + this.facing * 34,
      this.player.y - 3,
      "projectile",
    ) as Phaser.Physics.Arcade.Image;

    projectile
      .setDisplaySize(28, 18)
      .setDepth(9)
      .setVelocityX(this.facing * CFG.projectile.speed)
      .setFlipX(this.facing < 0);

    // Grup projectiles menggunakan allowGravity: false.
    projectile.setData("damage", CFG.projectile.damage);

    if (this.player.anims.currentAnim?.key !== "hero-dash") {
      this.player.play("hero-shoot", true);
    }
  }

  private updateTimers(delta: number): void {
    this.invulnerability = Math.max(0, this.invulnerability - delta);

    this.dashRemaining = Math.max(0, this.dashRemaining - delta);

    this.dashCooldown = Math.max(0, this.dashCooldown - delta);

    this.shootCooldown = Math.max(0, this.shootCooldown - delta);

    if (this.invulnerability > 0) {
      this.player.setAlpha(Math.floor(this.invulnerability / 100) % 2 ? 0.5 : 1);
    } else {
      this.player.setAlpha(1);
    }
  }

  private updateEnemies(): void {
    this.enemies.getChildren().forEach((object) => {
      const enemy = object as Phaser.Physics.Arcade.Sprite;

      if (!enemy.active || enemy.getData("defeated")) return;

      const body = enemy.body as Phaser.Physics.Arcade.Body;
      const minX = enemy.getData("minX") as number;
      const maxX = enemy.getData("maxX") as number;

      let direction = enemy.getData("direction") as -1 | 1;

      if (enemy.x <= minX) direction = 1;
      if (enemy.x >= maxX) direction = -1;

      enemy.setData("direction", direction);
      body.setVelocityX(direction * CFG.enemy.speed);
      enemy.setFlipX(direction > 0);
    });
  }

  private updateProjectiles(): void {
    this.projectiles.getChildren().forEach((object) => {
      const projectile = object as Phaser.Physics.Arcade.Image;

      if (!projectile.active) return;

      if (
        projectile.x < this.cameras.main.scrollX - 100 ||
        projectile.x > this.cameras.main.scrollX + CFG.width + 100
      ) {
        projectile.destroy();
      }
    });
  }

  private updateAnimations(): void {
    if (!this.player.active || this.gameState !== "playing") return;

    if (this.dashRemaining > 0) {
      if (this.player.anims.currentAnim?.key !== "hero-dash") {
        this.player.play("hero-dash", true);
      }

      return;
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (!body.blocked.down && !body.touching.down) {
      const key = body.velocity.y < 0 ? "hero-jump" : "hero-fall";

      if (this.player.anims.currentAnim?.key !== key) {
        this.player.play(key, true);
      }
    } else if (Math.abs(body.velocity.x) > 5) {
      if (this.player.anims.currentAnim?.key !== "hero-run") {
        this.player.play("hero-run", true);
      }
    } else if (this.player.anims.currentAnim?.key !== "hero-idle") {
      this.player.play("hero-idle", true);
    }

    this.player.setFlipX(this.facing < 0);
  }

  private hitEnemy(projectileObject: ArcadeObject, enemyObject: ArcadeObject): void {
    const projectile = projectileObject as Phaser.Physics.Arcade.Image;
    const enemy = enemyObject as Phaser.Physics.Arcade.Sprite;

    if (!projectile.active || !enemy.active || enemy.getData("defeated")) {
      return;
    }

    projectile.destroy();

    const hp = (enemy.getData("hp") as number) - (projectile.getData("damage") as number);

    enemy.setData("hp", hp);

    if (hp <= 0) {
      this.defeatEnemy(enemy);
    } else {
      enemy.setTint(0xffffff);

      this.time.delayedCall(120, () => {
        if (enemy.active) enemy.clearTint();
      });
    }
  }

  private defeatEnemy(enemy: Phaser.Physics.Arcade.Sprite): void {
    if (enemy.getData("defeated")) return;

    enemy.setData("defeated", true);
    enemy.setVelocity(0, 0);

    const body = enemy.body as Phaser.Physics.Arcade.Body | null;

    if (body) {
      body.enable = false;
    }

    const kind = enemy.getData("kind") as string;

    enemy.play(`germ-${kind}-defeat`);

    this.score += 25;
    this.enemiesDefeated += 1;

    this.showMessage("+25 poin!", 700);

    this.time.delayedCall(500, () => {
      if (enemy.active) enemy.destroy();
    });

    this.updateHUD();
  }

  private hitPlayerFromEnemy(_playerObject: ArcadeObject, enemyObject: ArcadeObject): void {
    const enemy = enemyObject as Phaser.Physics.Arcade.Sprite;

    if (!enemy.active || enemy.getData("defeated")) return;

    if (this.dashRemaining > 0) {
      this.defeatEnemy(enemy);
      return;
    }

    this.takeDamage();
  }

  private takeDamage(fell = false): void {
    if (this.invulnerability > 0 || this.gameState !== "playing") {
      return;
    }

    this.health -= 1;
    this.invulnerability = CFG.player.invulnerabilityMs;

    if (fell) {
      this.player.setPosition(this.lastCheckpointX, 360);
      this.player.setVelocity(0, 0);
    } else {
      const knockback = this.player.x < this.cameras.main.midPoint.x ? 1 : -1;

      this.player.setVelocity(knockback * 250, -250);
    }

    this.showMessage(
      fell ? "Hati-hati! Kamu kembali ke checkpoint." : "Terkena kuman! Tetap semangat.",
      1400,
    );

    this.updateHUD();

    if (this.health <= 0) {
      this.finishGame(false);
    }
  }

  private collectPickup(_playerObject: ArcadeObject, pickupObject: ArcadeObject): void {
    const pickup = pickupObject as Phaser.Physics.Arcade.Image;

    if (!pickup.active) return;

    const kind = pickup.getData("kind") as string;
    pickup.destroy();

    if (kind === "health") {
      this.health = Math.min(CFG.player.maxHealth, this.health + 1);

      this.showMessage("Nyawa pulih!", 1000);
    } else if (kind === "energy") {
      this.dashCooldown = 0;
      this.score += 10;

      this.showMessage("Energi bertambah!", 1000);
    } else if (kind === "shield") {
      this.invulnerability = Math.max(this.invulnerability, 2500);

      this.score += 15;
      this.showMessage("Perlindungan aktif!", 1000);
    } else if (kind === "knowledge-token") {
      this.knowledge += 1;
      this.score += 10;

      this.showMessage("Pengetahuan bertambah! +10 poin", 1200);
    }

    this.updateHUD();
  }

  private activateCheckpoint(): void {
    this.checkpointReached = true;
    this.lastCheckpointX = CFG.level.checkpointX;

    this.showMessage(
      "Checkpoint aktif! Ventilasi yang baik membantu mengurangi risiko penularan TBC.",
      2600,
    );

    this.updateHUD();
  }

  private updateHUD(): void {
    if (!this.healthText) return;

    this.healthText.setText(
      `NYAWA ${"♥".repeat(this.health)}${"♡".repeat(
        Math.max(0, CFG.player.maxHealth - this.health),
      )}`,
    );

    this.scoreText.setText(`SKOR ${this.score}`);
    this.knowledgeText.setText(`PENGETAHUAN ${this.knowledge}`);

    this.statusText.setText(
      this.checkpointReached ? "CHECKPOINT AKTIF" : "MISI: JELAJAHI LINGKUNGAN",
    );
  }

  private showMessage(message: string, duration: number): void {
    this.messageText.setText(message);
    this.messageText.setAlpha(1);

    this.tweens.killTweensOf(this.messageText);

    this.tweens.add({
      targets: this.messageText,
      alpha: 0,
      delay: duration,
      duration: 250,
    });
  }

  private createStartOverlay(): void {
    this.overlay = this.add.container(0, 0).setDepth(200).setScrollFactor(0);

    const backdrop = this.add.rectangle(
      CFG.width / 2,
      CFG.height / 2,
      CFG.width,
      CFG.height,
      CFG.colors.ink,
      0.84,
    );

    const title = this.add
      .text(CFG.width / 2, 155, "LASKAR ANTI KUMAN", {
        fontFamily: "Arial",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#6ee7b7",
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(CFG.width / 2, 205, "Jelajahi lingkungan sehat dan kumpulkan pengetahuan.", {
        fontFamily: "Arial",
        fontSize: "17px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: 650 },
      })
      .setOrigin(0.5);

    const instructions = this.add
      .text(
        CFG.width / 2,
        275,
        "A / D atau ← / → : bergerak\nW / SPACE / ↑ : lompat\nX : tembak     SHIFT : dash     P : jeda\n\nKalahkan kuman metaforis, kumpulkan item, lalu capai gerbang akhir.",
        {
          fontFamily: "Arial",
          fontSize: "17px",
          color: "#e2e8f0",
          align: "center",
          lineSpacing: 8,
          wordWrap: { width: CFG.width - 60 },
        },
      )
      .setOrigin(0.5);

    const button = this.add
      .rectangle(CFG.width / 2, 410, 210, 54, CFG.colors.mint)
      .setInteractive({ useHandCursor: true });

    const buttonText = this.add
      .text(CFG.width / 2, 410, "MULAI MISI", {
        fontFamily: "Arial",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#10231d",
      })
      .setOrigin(0.5);

    button.on("pointerdown", () => this.startGame());

    button.on("pointerover", () => {
      button.setFillStyle(0x34d399);
    });

    button.on("pointerout", () => {
      button.setFillStyle(CFG.colors.mint);
    });

    this.overlay.add([backdrop, title, subtitle, instructions, button, buttonText]);
  }

  private startGame(): void {
    if (this.gameState !== "ready") return;

    this.gameState = "playing";
    this.overlay.setVisible(false);
    this.player.setVelocity(0, 0);
    this.physics.resume();
  }

  private pauseGame(): void {
    if (this.gameState !== "playing") return;

    this.gameState = "paused";
    this.physics.pause();

    this.overlay.removeAll(true);

    const shade = this.add
      .rectangle(CFG.width / 2, CFG.height / 2, CFG.width, CFG.height, CFG.colors.ink, 0.8)
      .setScrollFactor(0);

    const label = this.add
      .text(CFG.width / 2, CFG.height / 2 - 35, "PERMAINAN DIJEDA", {
        fontFamily: "Arial",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    const hint = this.add
      .text(CFG.width / 2, CFG.height / 2 + 25, "Tekan P untuk melanjutkan.", {
        fontFamily: "Arial",
        fontSize: "17px",
        color: "#6ee7b7",
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    this.overlay.add([shade, label, hint]);
    this.overlay.setVisible(true);
  }

  private resumeGame(): void {
    if (this.gameState !== "paused") return;

    this.gameState = "playing";
    this.physics.resume();

    this.overlay.removeAll(true);
    this.overlay.setVisible(false);
  }

  private finishGame(won: boolean): void {
    if (this.gameState === "won" || this.gameState === "lost") {
      return;
    }

    this.gameState = won ? "won" : "lost";
    this.physics.pause();

    this.player.setVelocity(0, 0);
    this.player.play(won ? "hero-victory" : "hero-defeat", true);

    this.overlay.removeAll(true);
    this.overlay.setVisible(true);

    const shade = this.add.rectangle(
      CFG.width / 2,
      CFG.height / 2,
      CFG.width,
      CFG.height,
      CFG.colors.ink,
      0.86,
    );

    const title = this.add
      .text(CFG.width / 2, 175, won ? "MISI SELESAI!" : "AYO COBA LAGI!", {
        fontFamily: "Arial",
        fontSize: "36px",
        fontStyle: "bold",
        color: won ? "#6ee7b7" : "#7dd3fc",
      })
      .setOrigin(0.5);

    const summary = this.add
      .text(
        CFG.width / 2,
        240,
        `Skor: ${this.score}\nPengetahuan: ${this.knowledge}\nKuman diatasi: ${this.enemiesDefeated}`,
        {
          fontFamily: "Arial",
          fontSize: "20px",
          color: "#ffffff",
          align: "center",
          lineSpacing: 10,
        },
      )
      .setOrigin(0.5);

    const message = this.add
      .text(
        CFG.width / 2,
        325,
        won
          ? "TBC dapat dicegah dan diobati. Dapatkan informasi dari tenaga kesehatan."
          : "Belajar dan mencoba lagi adalah bagian dari misi.",
        {
          fontFamily: "Arial",
          fontSize: "15px",
          color: "#cbd5e1",
          align: "center",
          wordWrap: { width: 700 },
        },
      )
      .setOrigin(0.5);

    const button = this.add
      .rectangle(CFG.width / 2, 405, 220, 54, CFG.colors.mint)
      .setInteractive({ useHandCursor: true });

    const buttonText = this.add
      .text(CFG.width / 2, 405, "MAIN LAGI", {
        fontFamily: "Arial",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#10231d",
      })
      .setOrigin(0.5);

    button.on("pointerdown", () => this.scene.restart());

    this.overlay.add([shade, title, summary, message, button, buttonText]);

    this.overlay.setDepth(200).setScrollFactor(0);

    this.game.events.emit("platformer:finish", {
      score: this.score,
      knowledge: this.knowledge,
      enemiesDefeated: this.enemiesDefeated,
      won,
    });
  }

  private cleanup(): void {
    this.touchPointers.clear();
    this.touchControls = [];
    this.tweens.killAll();
  }
}
