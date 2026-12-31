export type Action = "left" | "right" | "jump" | "shoot" | "sword" | "dash" | "ultimate" | "next" | "prev" | "wheel" | "assist" | "pause";

const KEY_MAP: Record<string, Action> = {
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
  KeyW: "jump", ArrowUp: "jump", Space: "jump",
  KeyX: "shoot", KeyJ: "shoot", KeyC: "sword", KeyK: "sword",
  ShiftLeft: "dash", ShiftRight: "dash", KeyL: "dash", KeyR: "ultimate", KeyI: "ultimate",
  KeyE: "next", KeyV: "next", KeyQ: "prev", KeyF: "assist", Tab: "wheel", KeyP: "pause", Escape: "pause",
};

/** Keyboard dan sentuh berbagi aksi; tiap sumber (tombol/jari) dilacak terpisah. */
export class InputManager {
  private held = new Map<string, Action>();
  private pressed = new Set<Action>();
  private enabled = false;
  private slot: number | null = null;

  setEnabled(value: boolean): void {
    this.enabled = value;
    if (!value) this.clear();
  }

  attach(): () => void {
    const down = (event: KeyboardEvent) => {
      // Angka 1-9 memilih elemen secara langsung.
      if (this.enabled && /^Digit[1-9]$/.test(event.code) && !event.repeat) this.slot = Number(event.code.slice(5)) - 1;
      if (this.enabled && event.code === "Digit0" && !event.repeat) this.slot = 9;
      if (this.enabled && event.code === "Minus" && !event.repeat) this.slot = 10;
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
    // Aksi yang sudah ditahan sumber lain tidak dipicu dua kali.
    if (!this.isDown(action)) this.pressed.add(action);
    this.held.set(source, action);
  }

  release(source: string): void {
    this.held.delete(source);
  }

  isDown(action: Action): boolean {
    for (const value of this.held.values()) if (value === action) return true;
    return false;
  }

  /** True sekali per penekanan. */
  consume(action: Action): boolean {
    return this.pressed.delete(action);
  }

  takeSlot(): number | null {
    const slot = this.slot;
    this.slot = null;
    return slot;
  }

  clear(): void {
    this.slot = null;
    this.held.clear();
    this.pressed.clear();
  }
}
