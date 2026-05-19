import { FaCompass, FaMap } from "react-icons/fa6";
import { twMerge } from "tailwind-merge";

const ICON_BLUE = "text-[#3B82F6]";

export type LocationHudStripProps = {
  heading: string;
  /** Nombre de la calle (Lua `streetLabel`) */
  streetLabel: string;
  className?: string;
};

/** Brújula + rumbo | calle — misma línea visual que reloj / ID (gunmetal). Solo se usa con minimapa visible. */
export function LocationHudStrip({ heading, streetLabel, className }: LocationHudStripProps) {
  const h = heading?.trim() || "—";
  const street = streetLabel?.trim() || "—";

  const cell =
    "flex min-h-0 min-w-0 items-center gap-1.5 self-stretch px-1.5 sm:gap-2 sm:px-2";
  const textRow = "truncate leading-none text-[0.68rem] font-black text-white sm:text-[0.72rem]";

  return (
    <div
      className={twMerge(
        "flex min-h-[2.375rem] min-w-0 flex-1 items-stretch overflow-hidden rounded-lg border border-white/[0.07] bg-[#343841] font-montserrat divide-x divide-white/[0.08]",
        className,
      )}
      title={street}
    >
      <div className={`${cell} shrink-0`}>
        <span className={`inline-flex size-[1.2rem] shrink-0 items-center justify-center ${ICON_BLUE}`} aria-hidden>
          <FaCompass className="h-4 w-4" />
        </span>
        <span className={`tabular-nums tracking-wide ${textRow}`}>{h}</span>
      </div>
      <div className={`${cell} min-w-0 flex-1`}>
        <span className={`inline-flex size-[1.2rem] shrink-0 items-center justify-center ${ICON_BLUE}`} aria-hidden>
          <FaMap className="h-4 w-4" />
        </span>
        <span className={`min-w-0 flex-1 ${textRow}`}>{street}</span>
      </div>
    </div>
  );
}
