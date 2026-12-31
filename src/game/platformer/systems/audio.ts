import type { BossId, LevelId, WeaponId } from "../types";
import type { Settings } from "./settings";

export type Track = "menu" | LevelId | "boss" | "final" | "ending";
export type Sfx =
  | "jump" | "land" | "dash" | "blaster" | "slash" | "hit" | "explode" | "hurt" | "checkpoint" | "phase"
  | "boss-down" | "weapon-get" | "unlock" | "select" | "warn" | "ult-charge" | "ult-blast"
  | "jakir-charge" | "jakir-slash" | "jakir-impact" | "death" | "s-up" | "s-thrust" | "s-spin"
  | "ally" | "transform" | "item" | "chest" | "puzzle-hit" | "puzzle-no" | "puzzle-ok" | `note-${number}` | "climb"
  | `h-${Exclude<WeaponId, "sword">}` | `d-${Exclude<WeaponId, "sword">}` | `w-${string}`
  | `sw-${Exclude<WeaponId, "sword">}-${number}` | `b-${BossId}-${"atk" | "ult"}`;

/** Panjang pasti tiap lagu (detik), agar perulangan MP3 tidak berjeda. */
const LENGTH: Record<Track, number> = {
  menu: 70, ventilation: 54.1936, district: 49.4117, medical: 60, foundry: 50.9091, cryo: 62.2222, power: 45.4054,
  mine: 56.9492, waste: 53.3333, orbital: 56, core: 44.8, boss: 40.9756, final: 39.0698, ending: 80,
};

const BASE = "/assets/audio/";

/** Satu konteks audio untuk seluruh halaman, sehingga musik tidak pernah berlipat saat scene diulang. */
class AudioManager {
  private context: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private source: AudioBufferSourceNode | null = null;
  private track: Track | null = null;
  private settings: Settings = { name: "", music: 0.55, sfx: 0.8, muted: false, buttonSize: 1, calm: false };
  private last = new Map<Sfx, number>();

  /** Harus dipanggil dari interaksi pengguna (kebijakan autoplay browser). */
  unlock(): void {
    if (typeof window === "undefined") return;
    if (!this.context) {
      this.context = new AudioContext();
      this.musicGain = this.context.createGain();
      this.sfxGain = this.context.createGain();
      this.musicGain.connect(this.context.destination);
      this.sfxGain.connect(this.context.destination);
      this.apply(this.settings);
    }
    void this.context.resume();
  }

  apply(settings: Settings): void {
    this.settings = settings;
    if (this.musicGain) this.musicGain.gain.value = settings.muted ? 0 : settings.music * 0.6;
    if (this.sfxGain) this.sfxGain.gain.value = settings.muted ? 0 : settings.sfx;
  }

  private load(name: string, type = "wav"): Promise<AudioBuffer | null> {
    const context = this.context;
    if (!context) return Promise.resolve(null);
    let buffer = this.buffers.get(name);
    if (!buffer) {
      buffer = fetch(`${BASE}${name}.${type}`)
        .then((response) => {
          if (!response.ok) throw new Error(`${response.status}`);
          return response.arrayBuffer();
        })
        .then((data) => context.decodeAudioData(data))
        .catch((error: unknown) => {
          console.error("Audio gagal dimuat:", name, error);
          return null;
        });
      this.buffers.set(name, buffer);
    }
    return buffer;
  }

  music(track: Track | null): void {
    if (!this.context || track === this.track) return;
    this.track = track;
    this.source?.stop();
    this.source = null;
    if (!track) return;
    void this.load(`music-${track}`, "mp3").then((buffer) => {
      if (!buffer || this.track !== track || this.source || !this.context || !this.musicGain) return;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopEnd = Math.min(LENGTH[track], buffer.duration);
      source.connect(this.musicGain);
      source.start();
      this.source = source;
    });
  }

  play(name: Sfx): void {
    if (!this.context || this.settings.muted) return;
    const now = this.context.currentTime;
    if (now - (this.last.get(name) ?? -1) < 0.05) return;
    this.last.set(name, now);
    void this.load(name).then((buffer) => {
      if (!buffer || !this.context || !this.sfxGain) return;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.sfxGain);
      source.start();
    });
  }

  suspend(value: boolean): void {
    if (!this.context) return;
    void (value ? this.context.suspend() : this.context.resume());
  }
}

export const audio = new AudioManager();
