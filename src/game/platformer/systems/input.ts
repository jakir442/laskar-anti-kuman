export type Action = "left" | "right" | "jump" | "shoot" | "sword" | "dash" | "next" | "prev" | "assist" | "pause";

const KEY_MAP: Record<string, Action> = {
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
  KeyW: "jump", ArrowUp: "jump", Space: "jump",
  KeyX: "shoot", KeyJ: "shoot", KeyC: "sword", KeyK: "sword",
  ShiftLeft: "dash", ShiftRight: "dash", KeyL: "dash",
  KeyE: "next", KeyV: "next", KeyQ: "prev", KeyF: "assist", KeyP: "pause", Escape: "pause",
};

/** Keyboard dan tombol sentuh digabung; setiap sumber (tombol/jari) dilacak terpisah. */
export class InputManager {
  private held = new Map<string, Action>();
  private queued = new Set<Action>();
  private enabled = false;

  setEnabled(value: boolean): void {
    this.enabled = value;
    if (!value) this.clear();
  }

  attach(): () => void {
    const down = (event: KeyboardEvent) => {
      const action = KEY_MAP[event.code];
      if (!action || !this.enabled) return;
      event.preventDefault();
      if (!event.repeat) this.press(event.code, action);
    };
    const up = (event: KeyboardEvent) => this.release(event.code);
    const blur = () => this.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      this.clear();
    };
  }

  press(source: string, action: Action): void {
    if (!this.enabled) return;
    this.held.set(source, action);
    this.queued.add(action);
  }

  release(source: string): void {
    this.held.delete(source);
  }

  isDown(action: Action): boolean {
    for (const value of this.held.values()) if (value === action) return true;
    return false;
  }

  /** True satu kali per penekanan, jadi menahan tombol tidak mengulang serangan. */
  consume(action: Action): boolean {
    return this.queued.delete(action);
  }

  clear(): void {
    this.held.clear();
    this.queued.clear();
  }
}
