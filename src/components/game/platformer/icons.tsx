const PATHS = {
  left: "M15 5 7 12l8 7z",
  right: "M9 5l8 7-8 7z",
  jump: "M12 3 5 11h4v6h6v-6h4zM6 20h12v2H6z",
  shoot: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm-1-5h2v6h-2zm0 16h2v6h-2zM1 11h6v2H1zm16 0h6v2h-6z",
  sword: "M19 2h3v3L11 16l-3-3zM5 12l7 7-2 2-2-2-3 3-3-3 3-3-2-2z",
  dash: "M9 5l7 7-7 7v-4l3-3-3-3zm7 0 7 7-7 7v-4l3-3-3-3zM1 8h6v2H1zm0 6h6v2H1z",
  ultimate: "M12 1l2.4 6.2L21 4l-3 6.4 5 2.6-6 1.8 2.2 7.2-5.8-4.4L9 23l-.8-7-6.700.2 5-4.400L2 6l7 2z",
  swap: "M4 8h12V4l6 6H4zm16 8H8v4l-6-6h18z",
  ally: "M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5zm4 5 1.500 1.500-6 6 1.500 1.500-1.500 1.500-1.500-1.500-2 2L7 16.500l2-2-1.500-1.500L9 11.500l1.500 1.500z",
  pause: "M6 4h4v16H6zm8 0h4v16h-4z",
  expand: "M3 3h7v2H5v5H3zm11 0h7v7h-2V5h-5zM3 14h2v5h5v2H3zm16 0h2v7h-7v-2h5z",
} as const;

export type IconName = keyof typeof PATHS;

export default function ControlIcon({ name, className = "size-[55%]" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d={PATHS[name]} fillRule="evenodd" />
    </svg>
  );
}
