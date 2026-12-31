// One set of line icons, so every button in Blossom looks the same.

const paths = {
  home: ["M3 11.5 12 4l9 7.5", "M5.5 10v10h13V10", "M10 20v-6h4v6"],
  play: ["M8 5v14l11-7z"],
  next: ["M5 12h14", "M13 6l6 6-6 6"],
  again: ["M3 12a9 9 0 1 0 3-6.7L3 8", "M3 3v5h5"],
  shuffle: ["M16 3h5v5", "M4 20 21 3", "M21 16v5h-5", "M15 15l6 6", "M4 4l5 5"],
  levels: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"],
  clear: ["M21 5H8l-6 7 6 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z", "M17 9.5l-5 5", "M12 9.5l5 5"],
  speaker: ["M11 5 6 9H3v6h3l5 4z", "M15.5 8.5a5 5 0 0 1 0 7", "M18.5 5.5a9.5 9.5 0 0 1 0 13"],
  mute: ["M11 5 6 9H3v6h3l5 4z", "M22 9l-6 6", "M16 9l6 6"],
  note: ["M9 18V5l12-2v13", "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  noteOff: ["M9 18V5l12-2v13", "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M3 3l18 18"],
  info: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 16v-5", "M12 8h.01"],
  close: ["M6 6l12 12", "M18 6 6 18"],
  lock: ["M6 11h12v9H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
  keyboard: ["M3 6h18v12H3z", "M7 10h.01", "M11 10h.01", "M15 10h.01", "M7 14h10"],
  star: ["M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  check: ["M4 12.5l5 5L20 6.5"],
  mic: ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "M5 11a7 7 0 0 0 14 0", "M12 18v3"],
  together: ["M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M2 21v-1a6 6 0 0 1 12 0v1", "M16 3.2a4 4 0 0 1 0 7.6", "M22 21v-1a6 6 0 0 0-4-5.6"],
  menu: ["M4 6h16", "M4 12h16", "M4 18h16"],
  spell: ["M4 20h4L19 9l-4-4L4 16z", "M13.5 6.5l4 4"],
  alone: ["M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M5 21v-1a7 7 0 0 1 14 0v1"],
  flag: ["M5 21V4", "M5 4h12l-2.5 4.5L17 13H5"],
} as const;

export type IconName = keyof typeof paths;

const filled: IconName[] = ["play", "star"];

export default function Icon({ name, size = 26 }: { name: IconName; size?: number }) {
  const solid = filled.includes(name);
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={solid ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={solid ? 1.5 : 2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
