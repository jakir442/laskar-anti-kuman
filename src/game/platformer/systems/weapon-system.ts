import { WEAPONS, WEAPON_ORDER } from "../data/weapons";
import type { WeaponId } from "../types";

/** Inventaris senjata jarak jauh. Pedang punya tombol sendiri dan selalu tersedia. */
export class WeaponInventory {
  private cooldowns: Partial<Record<WeaponId, number>> = {};
  readonly owned: WeaponId[];
  active: WeaponId;

  constructor(owned: WeaponId[], active: WeaponId) {
    this.owned = WEAPON_ORDER.filter((id) => owned.includes(id));
    this.active = this.ranged.includes(active) ? active : "blaster";
  }

  get ranged(): WeaponId[] {
    return this.owned.filter((id) => id !== "sword");
  }

  cycle(step: 1 | -1): WeaponId {
    const list = this.ranged;
    this.active = list[(list.indexOf(this.active) + step + list.length) % list.length];
    return this.active;
  }

  select(id: WeaponId): void {
    if (this.ranged.includes(id)) this.active = id;
  }

  tick(delta: number): void {
    for (const id of this.owned) this.cooldowns[id] = Math.max(0, (this.cooldowns[id] ?? 0) - delta);
  }

  /** Mengembalikan biaya energi bila senjata bisa dipakai, atau null. */
  use(id: WeaponId, energy: number): number | null {
    const weapon = WEAPONS[id];
    if ((this.cooldowns[id] ?? 0) > 0 || energy < weapon.cost) return null;
    this.cooldowns[id] = weapon.cooldown;
    return weapon.cost;
  }
}
