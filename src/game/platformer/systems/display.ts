/** Layar penuh dan kunci orientasi. Semua kegagalan diabaikan: game tetap jalan di tab biasa. */
type LockableOrientation = ScreenOrientation & { lock?: (orientation: "landscape") => Promise<void> };

export const isTouchDevice = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Panggil langsung dari klik/sentuhan pengguna. */
export async function enterImmersive(): Promise<boolean> {
  if (!isTouchDevice()) return false;
  let full = document.fullscreenElement !== null;
  try {
    if (!full && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      full = true;
    }
  } catch {
    full = false;
  }
  try {
    await (window.screen.orientation as LockableOrientation | undefined)?.lock?.("landscape");
  } catch {
    // iOS dan sebagian browser tidak mengizinkan; panduan rotasi menjadi cadangan.
  }
  return full;
}

export async function leaveImmersive(): Promise<void> {
  if (typeof document === "undefined") return;
  try {
    window.screen.orientation?.unlock?.();
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    // Tidak ada yang perlu dipulihkan.
  }
}
