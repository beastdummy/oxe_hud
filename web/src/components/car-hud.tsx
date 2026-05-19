import React, { useCallback, useMemo } from "react";
import { STATUS_DOCK_BOTTOM_PX } from "@/constants/hud-layout";
import { useNuiEvent } from "@/hooks/useNuiEvent";
import { usePlayerState } from "@/states/player";
import { useSkewedStyle, useSkewAmount } from "@/states/skewed-style";
import { useVehicleStateStore, type VehicleStateInterface } from "@/states/vehicle";
import { debug } from "@/utils/debug";
import { vehicleStatesEqual } from "@/utils/hud-state-equality";
import { isEnvBrowser } from "@/utils/misc";
import { FaFireFlameCurved, FaGasPump } from "react-icons/fa6";
import { PiEngineFill, PiHeadlightsFill, PiSeatbeltFill } from "react-icons/pi";
import { twMerge } from "tailwind-merge";
import { CircularStatRing } from "./ui/circular-stat-ring";
import { StatWidgetCard } from "./ui/stat-widget-card";
import Speedometer from "./ui/speedometer";

const RING_CARD =
  "h-[2.375rem] w-[2.375rem] min-h-[2.375rem] min-w-[2.375rem] max-h-[2.375rem] max-w-[2.375rem]";

/** Igual que anillos de hambre/sed: en dev / navegador se ven todos; en juego solo si hace falta */
const showAllVehicleRings = import.meta.env.DEV || isEnvBrowser();

const CarHud = React.memo(function CarHud() {
  const [vehicleState, setVehicleState] = useVehicleStateStore();
  const playerState = usePlayerState();
  const skewedStyle = useSkewedStyle();
  const skewedAmount = useSkewAmount();

  const handleVehicleStateUpdate = useCallback(
    (newState: VehicleStateInterface) => {
      setVehicleState((prevState) => {
        if (vehicleStatesEqual(prevState, newState)) {
          return prevState;
        }
        return newState;
      });
    },
    [setVehicleState],
  );

  useNuiEvent<VehicleStateInterface>("state::vehicle::set", handleVehicleStateUpdate);

  const speedUnitLabel = useMemo(() => {
    const u = (vehicleState.speedUnit || "mph").toString().toUpperCase();
    return u === "KPH" ? "KPH" : "MPH";
  }, [vehicleState.speedUnit]);

  const fuel = Math.min(100, Math.max(0, typeof vehicleState.fuel === "number" ? vehicleState.fuel : 0));
  const nos = Math.min(100, Math.max(0, typeof vehicleState.nos === "number" ? vehicleState.nos : 0));
  const engineHealth = Math.min(100, Math.max(0, typeof vehicleState.engineHealth === "number" ? vehicleState.engineHealth : 100));
  const headlights = Math.min(100, Math.max(0, typeof vehicleState.headlights === "number" ? vehicleState.headlights : 0));

  const showFuel = showAllVehicleRings || fuel < 99;
  const showNos = showAllVehicleRings || (nos > 0 && nos < 100);
  const showEngine = showAllVehicleRings || engineHealth < 99;
  const showHeadlights = showAllVehicleRings || headlights > 0;
  const showSeatbelt = showAllVehicleRings || !playerState.isSeatbeltOn;

  const vehicleRings = useMemo(
    () => (
      <div className="flex flex-wrap items-center justify-center gap-1">
        {showFuel && (
          <StatWidgetCard className={RING_CARD} title="Combustible">
            <CircularStatRing value={fuel} accent={fuel <= 20 ? "#EF4444" : fuel <= 35 ? "#FBBF24" : "#3B82F6"}>
              <FaGasPump className="text-white" />
            </CircularStatRing>
          </StatWidgetCard>
        )}
        {showNos && (
          <StatWidgetCard className={RING_CARD} title="NOS">
            <CircularStatRing value={nos} accent={nos <= 20 ? "#EF4444" : "#3B82F6"}>
              <FaFireFlameCurved className="text-white" />
            </CircularStatRing>
          </StatWidgetCard>
        )}
        {showEngine && (
          <StatWidgetCard className={RING_CARD} title="Motor">
            <CircularStatRing value={engineHealth} accent={engineHealth <= 30 ? "#EF4444" : engineHealth <= 55 ? "#FBBF24" : "#3B82F6"}>
              <PiEngineFill className="text-white" />
            </CircularStatRing>
          </StatWidgetCard>
        )}
        {showHeadlights && (
          <StatWidgetCard className={RING_CARD} title="Luces">
            <CircularStatRing value={headlights} accent="#3B82F6">
              <PiHeadlightsFill className="text-white" />
            </CircularStatRing>
          </StatWidgetCard>
        )}
        {showSeatbelt && (
          <StatWidgetCard
            className={twMerge(RING_CARD, !playerState.isSeatbeltOn && "ring-1 ring-red-500/70")}
            title="Cinturón"
          >
            <CircularStatRing
              value={playerState.isSeatbeltOn ? 100 : 0}
              accent={playerState.isSeatbeltOn ? "#3B82F6" : "#EF4444"}
            >
              <PiSeatbeltFill className={playerState.isSeatbeltOn ? "text-white" : "text-red-500"} />
            </CircularStatRing>
          </StatWidgetCard>
        )}
      </div>
    ),
    [fuel, nos, engineHealth, headlights, playerState.isSeatbeltOn, showFuel, showNos, showEngine, showHeadlights, showSeatbelt],
  );

  const content = useMemo(() => {
    if (!playerState.isInVehicle) {
      debug("(CarHud) Returning with no children since the player is not in a vehicle.");
      return null;
    }

    const positionStyle = { bottom: `${STATUS_DOCK_BOTTOM_PX}px` } as const;

    const skewStyle = skewedStyle
      ? {
          transform: `perspective(1000px) rotateY(-${skewedAmount}deg)`,
          backfaceVisibility: "hidden" as const,
          transformStyle: "preserve-3d" as const,
          willChange: "transform" as const,
        }
      : {};

    return (
      <div
        className="pointer-events-none fixed right-6 z-20 flex w-fit max-w-[96vw] flex-col items-center justify-end gap-2 transition-[bottom] duration-300 ease-out motion-reduce:transition-none sm:right-10 md:right-14"
        style={{ ...positionStyle, ...skewStyle }}
      >
        <div className="px-2 pb-1 pt-2">
          <Speedometer
            speed={vehicleState.speed}
            maxRpm={100}
            rpm={vehicleState.rpm}
            gears={vehicleState.gears}
            currentGear={vehicleState.currentGear}
            speedUnit={speedUnitLabel}
          />
        </div>
        <div className="px-3 py-2">{vehicleRings}</div>
      </div>
    );
  }, [
    playerState.isInVehicle,
    vehicleState,
    skewedStyle,
    skewedAmount,
    speedUnitLabel,
    vehicleRings,
  ]);

  return content;
});

export default CarHud;
