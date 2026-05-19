import { BiSolidShieldAlt2 } from "react-icons/bi";

export type HpArmorCardProps = {
  health: number;
  armor: number;
};

const BAR_ROW = "relative h-[0.45rem] w-full min-w-0 overflow-hidden rounded-sm bg-black/35";

/**
 * HP + armor as two wide, thin horizontal bars (long on X, narrow on Y).
 */
export function HpArmorCard({ health, armor }: HpArmorCardProps) {
  const hpPct = Math.min(100, Math.max(0, health));
  const arPct = Math.min(100, Math.max(0, armor));

  return (
    <div
      className="relative isolate flex w-[10.5rem] min-w-[10.5rem] max-w-[10.5rem] shrink-0 flex-col justify-center gap-y-1.5 rounded-lg border border-white/[0.07] bg-[#343841] px-2 py-1.5 font-montserrat sm:w-[11.5rem] sm:min-w-[11.5rem] sm:max-w-[11.5rem]"
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="w-5 shrink-0 text-center text-[0.5rem] font-black uppercase leading-none tracking-wide text-white/90">
          HP
        </span>
        <div className={`${BAR_ROW} flex-1`}>
          <div
            className="absolute inset-y-0 left-0 rounded-sm bg-[#3B82F6] transition-[width] duration-300 ease-out"
            style={{ width: `${hpPct}%` }}
          />
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2">
        <div className="flex w-5 shrink-0 justify-center text-white/90">
          <BiSolidShieldAlt2 className="text-[0.72rem]" />
        </div>
        <div className={`${BAR_ROW} flex-1 bg-[#3f4550]`}>
          <div
            className="absolute inset-y-0 left-0 rounded-sm bg-white/25 transition-[width] duration-300 ease-out"
            style={{ width: `${arPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
