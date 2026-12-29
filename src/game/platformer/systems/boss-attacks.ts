import Phaser from "phaser";
import { PLATFORMER_CONFIG as CFG } from "../config";
import type { Boss } from "../entities/boss";
import type { BossAttack } from "../types";

const G = CFG.groundY;

type Run = (boss: Boss) => number;

const spot = (boss: Boss, x: number, margin = 50) =>
  Phaser.Math.Clamp(x, boss.context.arenaLeft + margin, boss.context.arenaLeft + 960 - margin);

const side = (boss: Boss) => (boss.context.target().x < boss.sprite.x ? -1 : 1);

const aimed = (boss: Boss, speed: number, spread = 0, tint?: number) => {
  const t = boss.context.target();
  const angle = Math.atan2(t.y - boss.sprite.y, t.x - boss.sprite.x) + spread;
  boss.context.shot(boss.sprite.x, boss.sprite.y, Math.cos(angle) * speed, Math.sin(angle) * speed, { destructible: true, tint });
};

const radial = (boss: Boss, count: number, speed: number) => {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + boss.time / 900;
    boss.context.shot(boss.sprite.x, boss.sprite.y, Math.cos(angle) * speed, Math.sin(angle) * speed, { destructible: true });
  }
};

/** Lompat ke posisi pemain, gelombang tanah saat mendarat. */
const leap: Run = (boss) => {
  const landing = spot(boss, boss.context.target().x, 70);
  boss.context.zone(landing - 55, G - 14, 110, 14, 700, 0);
  boss.later(350, () => {
    boss.move({ x: landing, y: G - 260, duration: 310, ease: "Quad.easeOut" });
    boss.later(320, () => {
      boss.move({ y: G - 74, duration: 300, ease: "Quad.easeIn" });
      boss.later(310, () => {
        boss.context.shake();
        for (const way of [-1, 1]) boss.context.shot(boss.sprite.x + way * 55, G - 16, way * 300, 0, { texture: "shot-gust" });
      });
    });
  });
  return 1800;
};

const ATTACKS: Record<BossAttack, Run> = {
  gust: (boss) => {
    [G - 22, G - 104, G - 22].forEach((height, i) =>
      boss.later(350 + i * 520, () => boss.context.shot(boss.sprite.x + side(boss) * 50, height, side(boss) * 330, 0, { texture: "shot-gust" })));
    return 1700;
  },
  volley: (boss) => {
    [0, 1, 2].forEach((i) => boss.later(300 + i * 260, () => aimed(boss, 280)));
    return 1300;
  },
  dive: (boss) => {
    const x = boss.context.target().x;
    boss.context.zone(x - 55, G - 14, 110, 14, 700, 0);
    boss.later(700, () => boss.move({ x: spot(boss, x, 70), y: G - 74, duration: 520, yoyo: true, hold: 280, ease: "Quad.easeIn" }));
    return 1900;
  },
  rain: (boss) => {
    [-260, -90, 90, 260].forEach((offset, i) => {
      const x = spot(boss, boss.context.target().x + offset, 30);
      boss.context.zone(x - 18, G - 8, 36, 8, 800 + i * 150, 0);
      boss.later(800 + i * 150, () => boss.context.shot(x, 70, 0, 430, { destructible: true }));
    });
    return 1900;
  },
  vacuum: (boss) => {
    boss.context.wind(side(boss) * -170, 2200);
    [500, 1200, 1900].forEach((ms) => boss.later(ms, () =>
      boss.context.shot(boss.sprite.x - side(boss) * 420, G - 22, side(boss) * 260, 0, { texture: "shot-gust" })));
    return 2400;
  },
  drones: (boss) => {
    for (const offset of [-240, 240]) boss.context.spawn("drone", spot(boss, boss.sprite.x + offset, 80), 250);
    return 900;
  },
  cross: (boss) => {
    const fire = (diagonal: boolean) => {
      for (let i = 0; i < 4; i += 1) {
        const angle = (Math.PI / 2) * i + (diagonal ? Math.PI / 4 : 0);
        boss.context.shot(boss.sprite.x, boss.sprite.y, Math.cos(angle) * 260, Math.sin(angle) * 260, { destructible: true });
      }
    };
    [0, 1, 2, 3].forEach((i) => boss.later(350 + i * 320, () => fire(i % 2 === 1)));
    return 1800;
  },
  ring: (boss) => {
    boss.later(550, () => radial(boss, 10, 215));
    return 1500;
  },
  charge: (boss) => {
    const left = boss.context.arenaLeft;
    const destination = boss.sprite.x > left + 480 ? left + 90 : left + 870;
    boss.context.zone(left + 20, G - 14, 920, 14, 850, 0);
    boss.later(850, () => boss.move({ x: destination, duration: 950, ease: "Sine.easeInOut" }));
    return 2000;
  },
  slam: leap,
  orbs: (boss) => {
    [-70, 0, 70].forEach((offset, i) => boss.later(300 + i * 250, () =>
      boss.context.shot(boss.sprite.x + offset, boss.sprite.y - 60, 0, -60, { homing: true, destructible: true, life: 4500 })));
    return 1600;
  },
  illusion: (boss) => {
    boss.decoys.forEach((decoy) => decoy.destroy());
    const spots = Phaser.Utils.Array.Shuffle([150, 480, 810]).map((offset) => boss.context.arenaLeft + offset);
    boss.sprite.x = spots[0];
    boss.decoys = spots.slice(1).map((x) =>
      boss.scene.add.sprite(x, boss.sprite.y, boss.anim("idle")).play(boss.anim("idle")).setDepth(7).setAlpha(0.75));
    boss.later(900, () => {
      for (const body of [boss.sprite, ...boss.decoys]) {
        const t = boss.context.target();
        const angle = Math.atan2(t.y - body.y, t.x - body.x);
        boss.context.shot(body.x, body.y, Math.cos(angle) * 190, Math.sin(angle) * 190, { destructible: true });
      }
    });
    boss.later(3400, () => {
      boss.decoys.forEach((decoy) => decoy.destroy());
      boss.decoys = [];
    });
    return 2500;
  },
  zones: (boss) => {
    for (const offset of [0, -240, 240]) {
      boss.context.zone(spot(boss, boss.context.target().x + offset, 60) - 50, G - 44, 100, 44, 950, 800, "gas");
    }
    return 1900;
  },
  pillars: (boss) => {
    [0, 1, 2].forEach((i) => boss.later(i * 650, () =>
      boss.context.zone(spot(boss, boss.context.target().x, 40) - 34, 90, 68, G - 90, 750, 350, "laser")));
    return 2600;
  },
  lava: (boss) => {
    // Lantai menjadi lava; pijakan tetap aman.
    boss.context.zone(boss.context.arenaLeft, G - 18, 960, 18, 1300, 2000, "fire");
    boss.later(1800, () => aimed(boss, 230, 0, 0xfb923c));
    return 3300;
  },
  fireballs: (boss) => {
    [0, 1, 2].forEach((i) => boss.later(300 + i * 380, () => {
      const dx = boss.context.target().x - boss.sprite.x;
      boss.context.shot(boss.sprite.x, boss.sprite.y - 30, dx / 1.05 + (i - 1) * 60, -520, { gravity: 900, puddle: true, tint: 0xfb923c });
    }));
    return 1800;
  },
  breath: (boss) => {
    const way = side(boss);
    const x = way > 0 ? boss.sprite.x + 50 : boss.sprite.x - 350;
    boss.context.zone(x, G - 66, 300, 48, 900, 900, "fire");
    return 2000;
  },
  icicles: (boss) => {
    [-300, -150, 0, 150, 300].forEach((offset, i) => {
      const x = spot(boss, boss.context.target().x + offset, 30);
      boss.later(i * 170, () => {
        boss.context.zone(x - 16, G - 8, 32, 8, 800, 0);
        boss.later(800, () => boss.context.shot(x, 80, 0, 470, { falling: true, tint: 0xbae6fd }));
      });
    });
    return 2300;
  },
  shards: (boss) => {
    boss.later(500, () => [-0.35, -0.17, 0, 0.17, 0.35].forEach((spread) => aimed(boss, 300, spread, 0x93c5fd)));
    return 1300;
  },
  frost: (boss) => {
    const x = spot(boss, boss.context.target().x, 130);
    boss.context.zone(x - 130, G - 130, 260, 130, 1100, 0);
    boss.later(1100, () => {
      const t = boss.context.target();
      const cloud = boss.scene.add.rectangle(x, G - 65, 260, 130, 0x93c5fd, 0.6).setDepth(11);
      boss.scene.tweens.add({ targets: cloud, alpha: 0, duration: 600, onComplete: () => cloud.destroy() });
      if (Math.abs(t.x - x) < 130 && t.y > G - 140) boss.context.chill(2000);
    });
    return 1700;
  },
  strikes: (boss) => {
    [0, 1, 2, 3].forEach((i) => boss.later(i * 450, () =>
      boss.context.zone(spot(boss, boss.context.target().x, 30) - 22, 40, 44, G - 40, 650, 220, "electric")));
    return 2500;
  },
  grid: (boss) => {
    const left = boss.context.arenaLeft;
    for (let i = 0; i < 6; i += 1) boss.context.zone(left + i * 160, G - 20, 160, 20, i % 2 ? 1900 : 900, 800, "electric");
    return 2900;
  },
  beam: (boss) => {
    const low = boss.turn % 2 === 0;
    // Sinar rendah dilompati; sinar tinggi aman bila tetap di tanah.
    boss.context.zone(boss.context.arenaLeft + 20, low ? G - 24 : G - 116, 920, low ? 24 : 40, 1050, 650, "electric");
    return 2000;
  },
  burrow: (boss) => {
    boss.hidden = true;
    boss.move({ y: G + 110, duration: 450 });
    boss.later(500, () => {
      boss.sprite.setVisible(false);
      boss.later(350, () => {
        const x = spot(boss, boss.context.target().x, 70);
        boss.context.zone(x - 60, G - 16, 120, 16, 850, 0);
        boss.later(850, () => {
          boss.sprite.setVisible(true).setPosition(x, G + 80);
          boss.hidden = false;
          boss.context.shake();
          boss.context.zone(x - 60, G - 120, 120, 120, 0, 280, "spike");
          boss.move({ y: G - 74, duration: 260, ease: "Back.easeOut" });
          for (const way of [-1, 1]) boss.context.shot(x + way * 40, G - 140, way * 170, -200, { gravity: 700, falling: true, tint: 0xa16207 });
        });
      });
    });
    return 2500;
  },
  rocks: (boss) => {
    for (let i = 0; i < 6; i += 1) {
      const x = boss.context.arenaLeft + 80 + i * 160 + Phaser.Math.Between(-40, 40);
      boss.later(i * 210, () => {
        boss.context.zone(x - 18, G - 8, 36, 8, 850, 0);
        boss.later(850, () => boss.context.shot(x, 60, 0, 430, { falling: true, tint: 0xa8a29e }));
      });
    }
    boss.context.shake();
    return 2500;
  },
  quake: (boss) => {
    [400, 1150, 1900].forEach((ms) => boss.later(ms, () => {
      boss.context.shake();
      for (const way of [-1, 1]) boss.context.shot(boss.sprite.x + way * 50, G - 16, way * 280, 0, { texture: "shot-gust", tint: 0xfbbf24 });
    }));
    return 2300;
  },
  globs: (boss) => {
    [-180, 0, 180].forEach((offset, i) => boss.later(300 + i * 300, () => {
      const dx = boss.context.target().x + offset - boss.sprite.x;
      boss.context.shot(boss.sprite.x, boss.sprite.y - 40, dx / 1.2, -560, { gravity: 900, puddle: true, tint: 0x84cc16 });
    }));
    return 1900;
  },
  fog: (boss) => {
    // Kabut di seluruh arena kecuali satu ruang aman.
    const left = boss.context.arenaLeft;
    const safe = [110, 400, 690][boss.turn % 3];
    const marker = boss.scene.add.rectangle(left + safe + 90, G - 60, 180, 120, 0x22c55e, 0.25).setStrokeStyle(3, 0x22c55e).setDepth(6);
    boss.later(3000, () => marker.destroy());
    boss.context.zone(left, G - 120, safe, 120, 1500, 1200, "gas");
    boss.context.zone(left + safe + 180, G - 120, 780 - safe, 120, 1500, 1200, "gas");
    return 3100;
  },
  gravity: (boss) => {
    boss.context.gravity(0.45, 3500);
    boss.later(900, () => radial(boss, 8, 170));
    boss.later(2200, () => radial(boss, 8, 170));
    return 2800;
  },
  meteors: (boss) => {
    for (let i = 0; i < 5; i += 1) {
      boss.later(i * 330, () => {
        const x = spot(boss, boss.context.target().x + Phaser.Math.Between(-140, 140), 30);
        boss.context.zone(x - 22, G - 8, 44, 8, 800, 0);
        boss.later(800, () => boss.context.shot(x + 160, 40, -370, 990, { falling: true, tint: 0xfb923c, puddle: false }));
      });
    }
    return 2600;
  },
  nova: (boss) => {
    // Jurus pamungkas: seluruh arena kecuali lingkaran aman.
    const left = boss.context.arenaLeft;
    const safe = boss.context.target().x > left + 480 ? 120 : 660;
    const marker = boss.scene.add.circle(left + safe + 90, G - 50, 80, 0x22c55e, 0.3).setStrokeStyle(4, 0x22c55e).setDepth(6);
    boss.later(2800, () => marker.destroy());
    boss.context.zone(left, 60, safe, G - 60, 2200, 500, "laser");
    boss.context.zone(left + safe + 180, 60, 780 - safe, G - 60, 2200, 500, "laser");
    boss.later(2200, () => boss.context.shake());
    return 3200;
  },
};

export function performAttack(boss: Boss, attack: BossAttack): number {
  return ATTACKS[attack](boss);
}
