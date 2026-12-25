import { useSnow } from "@/lib/snow/store";

/** A small Santa hat resting on the corner of the header logo, in season. It
 * does not move, so it stays for visitors who prefer reduced motion. */
export function SantaHat() {
  const season = useSnow((s) => s.season);
  if (!season) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 40"
      className="santa-hat pointer-events-none absolute -left-[9px] -top-[13px] h-[22px] w-auto"
    >
      <defs>
        <linearGradient id="santa-felt" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#e5484e" />
          <stop offset="0.5" stopColor="#c0272d" />
          <stop offset="1" stopColor="#8f1a1f" />
        </linearGradient>
        <linearGradient id="santa-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d5dfec" />
        </linearGradient>
      </defs>
      <path
        d="M8 30 C9 17 16 5 27 3.5 C35 2.6 41 8 43.5 17 C39.5 14.6 36.4 14.6 34.6 16.4 C37 20.5 38.6 25 39.5 30 Z"
        fill="url(#santa-felt)"
      />
      <path
        d="M34.6 16.4 C32.6 13.4 30 11.4 27 10.6"
        fill="none"
        stroke="#6f1317"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <g fill="url(#santa-fur)" stroke="#8ea3bf" strokeWidth="1">
        <circle cx="43" cy="18.6" r="4.3" />
        <path d="M7.4 27.2 C16 24.6 31 24.6 40.4 27.2 C43.6 28.2 43.6 35 40.4 35.8 C31 38.2 16.6 38.2 7.4 35.8 C4.2 35 4.2 28.2 7.4 27.2 Z" />
      </g>
    </svg>
  );
}
