import type { ComponentChildren } from "preact";
import { useMemo } from "preact/hooks";

const ACCENT = "#3B82F6";
const TRACK = "rgba(255,255,255,0.2)";

/**
 * Rounded-rect ring in viewBox 0 0 100 100 — starts at top centre (12 o'clock), runs clockwise.
 */
const SQUARE_RING_PATH =
  "M 50 9 L 82 9 A 9 9 0 0 1 91 18 L 91 82 A 9 9 0 0 1 82 91 L 18 91 A 9 9 0 0 1 9 82 L 9 18 A 9 9 0 0 1 18 9 L 50 9 Z";

export type CircularStatRingProps = {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  children: ComponentChildren;
  accent?: string;
};

/**
 * Square progress ring — conic mask from 12 o'clock (same as path start), clockwise full turn at 100 %.
 */
export function CircularStatRing({
  value,
  max = 100,
  size = 34,
  stroke = 12,
  children,
  accent = ACCENT,
}: CircularStatRingProps) {
  const pct = useMemo(() => Math.min(100, Math.max(0, (value / max) * 100)), [value, max]);

  /* Conic mask: `from 0deg` = 12 en punto (arriba), igual que el inicio del path. Barrido 0–360° horario;
     al 100 % vuelta completa como la aguja. `from 0.25turn` arrancaba a las 3 y desalineaba el relleno. */
  const sweepDeg = Math.max(0.35, (pct / 100) * 360);
  const maskCone = `conic-gradient(from 0deg at 50% 50%, #000 0deg, #000 ${sweepDeg}deg, transparent ${sweepDeg}deg)`;

  return (
    <div className="flex flex-col items-center font-montserrat">
      <div
        className="relative shrink-0 overflow-hidden"
        style={{ width: size, height: size, minWidth: size, minHeight: size }}
      >
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className="block max-h-full max-w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            d={SQUARE_RING_PATH}
            fill="none"
            stroke={TRACK}
            strokeWidth={stroke}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          className="pointer-events-none absolute left-0 top-0 max-h-full max-w-full"
          preserveAspectRatio="xMidYMid meet"
          style={{
            WebkitMaskImage: maskCone,
            maskImage: maskCone,
          }}
        >
          <path
            d={SQUARE_RING_PATH}
            fill="none"
            stroke={accent}
            strokeWidth={stroke}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="transition-[stroke] duration-300 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-white [&>svg]:h-[46%] [&>svg]:w-[46%] [&>svg]:max-h-[15px] [&>svg]:max-w-[15px] sm:[&>svg]:max-h-[16px] sm:[&>svg]:max-w-[16px]">
          {children}
        </div>
      </div>
    </div>
  );
}
