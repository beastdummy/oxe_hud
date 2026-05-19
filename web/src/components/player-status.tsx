import { useNuiEvent } from "@/hooks/useNuiEvent";
import { MinimapStateInterface, useMinimapState, useMinimapStateStore } from "@/states/minimap";
import { PlayerStateInterface, usePlayerStateStore } from "@/states/player";
import { minimapStatesEqual, playerStatesEqual } from "@/utils/hud-state-equality";
import {
  FOOT_TOP_BAR_GAP_ABOVE_STATUS_PX,
  STATUS_DOCK_BOTTOM_PX,
  STATUS_ROW_HEIGHT_PX,
} from "@/constants/hud-layout";
import { buildHudDockLayout } from "@/utils/minimap-layout";
import { isEnvBrowser } from "@/utils/misc";
import React, { useCallback, useEffect, useMemo, useState } from "preact/compat";
import {
  FaBurger,
  FaBrain,
  FaClock,
  FaGlassWater,
  FaMicrophone,
  FaPersonRunning,
  FaPersonSwimming,
} from "react-icons/fa6";
import { twMerge } from "tailwind-merge";
import { CircularStatRing } from "./ui/circular-stat-ring";
import { HpArmorCard } from "./ui/hp-armor-card";
import { LocationHudStrip } from "./ui/location-hud-strip";
import { StatWidgetCard } from "./ui/stat-widget-card";

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

const showAllStatusRings = import.meta.env.DEV || isEnvBrowser();

const PlayerStatus = () => {
  const [playerState, setPlayerState] = usePlayerStateStore();
  const [, setMinimapState] = useMinimapStateStore();
  const minimap = useMinimapState();
  const [timeLabel, setTimeLabel] = useState("—");

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setTimeLabel(`${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const onGlobalState = useCallback(
    (data: { minimap: MinimapStateInterface; player: PlayerStateInterface }) => {
      setPlayerState((prev) => (playerStatesEqual(prev, data.player) ? prev : data.player));
      setMinimapState((prev) => (minimapStatesEqual(prev, data.minimap) ? prev : data.minimap));
    },
    [setPlayerState, setMinimapState],
  );

  useNuiEvent<{ minimap: MinimapStateInterface; player: PlayerStateInterface }>("state::global::set", onGlobalState);

  const hungerValue = Math.min(100, Math.max(0, typeof playerState.hunger === "number" ? playerState.hunger : 100));
  const thirstValue = Math.min(100, Math.max(0, typeof playerState.thirst === "number" ? playerState.thirst : 100));

  const stressPct = useMemo(() => {
    if (typeof playerState.stress === "number") {
      return Math.min(100, Math.max(0, Math.round(playerState.stress)));
    }
    return 0;
  }, [playerState.stress]);

  const staminaValue = useMemo(
    () => (typeof playerState.stamina === "number" ? Math.min(100, Math.max(0, playerState.stamina)) : 100),
    [playerState.stamina],
  );

  const oxygenValue = useMemo(
    () => (typeof playerState.oxygen === "number" ? Math.min(100, Math.max(0, playerState.oxygen)) : 100),
    [playerState.oxygen],
  );

  const showHunger = showAllStatusRings || hungerValue < 99;
  const showThirst = showAllStatusRings || thirstValue < 99;
  const showStamina = showAllStatusRings || staminaValue < 99;
  const showOxygen = showAllStatusRings || oxygenValue < 99;
  const showStress = showAllStatusRings || stressPct >= 1;

  const voiceNum = typeof playerState.voice === "number" ? playerState.voice : 0;
  const serverId = typeof playerState.serverId === "number" ? playerState.serverId : 0;

  const showTopBarAboveMinimap = playerState.showMinimap === true;

  const layout = useMemo(() => buildHudDockLayout(minimap), [minimap]);

  const columnStyle = {
    left: layout.columnLeft,
    maxWidth: layout.columnMaxWidth,
  } as const;

  const statusDockStyle = {
    ...columnStyle,
    bottom: layout.statusBottom,
  } as const;

  const footTopBarBottomPx = STATUS_DOCK_BOTTOM_PX + STATUS_ROW_HEIGHT_PX + FOOT_TOP_BAR_GAP_ABOVE_STATUS_PX;

  const topBarDockStyle = showTopBarAboveMinimap
    ? ({
        left: layout.columnLeft,
        width: layout.topBarWidth,
        maxWidth: layout.topBarWidth,
        bottom: layout.topBarAboveMinimapBottom,
      } as const)
    : ({
        ...columnStyle,
        bottom: `${footTopBarBottomPx}px`,
      } as const);

  const topBarStrip = (showLocation: boolean) => (
    <div className={twMerge("flex min-w-0 items-center gap-1", showLocation && "w-full")}>
      <StatWidgetCard className="h-[2.375rem] min-h-[2.375rem] shrink-0 flex-row items-center justify-center px-2.5 py-0">
        <span className="text-[0.62rem] font-black uppercase tracking-wide text-white sm:text-[0.66rem]">
          ID <span className="tabular-nums">{serverId}</span>
        </span>
      </StatWidgetCard>
      <StatWidgetCard className="h-[2.375rem] min-h-[2.375rem] shrink-0 flex-row items-center justify-center gap-1.5 px-2.5 py-0">
        <FaClock className="h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden />
        <span className="text-[0.68rem] font-black tabular-nums leading-none text-white sm:text-[0.72rem]">
          {timeLabel}
        </span>
      </StatWidgetCard>
      {showLocation ? (
        <LocationHudStrip heading={playerState.heading ?? ""} streetLabel={playerState.streetLabel ?? ""} />
      ) : null}
    </div>
  );

  const statusRowStrip = (
    <div className="flex max-w-[100%] flex-wrap content-center items-center gap-x-1 gap-y-1">
      <StatWidgetCard
        className={twMerge(
          "h-[2.375rem] w-[2.375rem] min-h-[2.375rem] min-w-[2.375rem] max-h-[2.375rem] max-w-[2.375rem]",
          playerState.mic && "ring-1 ring-amber-400/55",
        )}
        title="Voz / micrófono"
      >
        <CircularStatRing value={voiceNum} accent={playerState.mic ? "#FBBF24" : "#3B82F6"}>
          <FaMicrophone className="text-white" />
        </CircularStatRing>
      </StatWidgetCard>

      <HpArmorCard health={playerState.health} armor={playerState.armor} />

      {showHunger && (
        <StatWidgetCard className="h-[2.375rem] w-[2.375rem] min-h-[2.375rem] min-w-[2.375rem] max-h-[2.375rem] max-w-[2.375rem]">
          <CircularStatRing value={hungerValue}>
            <FaBurger className="text-white" />
          </CircularStatRing>
        </StatWidgetCard>
      )}

      {showThirst && (
        <StatWidgetCard className="h-[2.375rem] w-[2.375rem] min-h-[2.375rem] min-w-[2.375rem] max-h-[2.375rem] max-w-[2.375rem]">
          <CircularStatRing value={thirstValue}>
            <FaGlassWater className="text-white" />
          </CircularStatRing>
        </StatWidgetCard>
      )}

      {showStamina && (
        <StatWidgetCard className="h-[2.375rem] w-[2.375rem] min-h-[2.375rem] min-w-[2.375rem] max-h-[2.375rem] max-w-[2.375rem]">
          <CircularStatRing value={staminaValue}>
            <FaPersonRunning className="text-white" />
          </CircularStatRing>
        </StatWidgetCard>
      )}

      {showStress && (
        <StatWidgetCard className="h-[2.375rem] w-[2.375rem] min-h-[2.375rem] min-w-[2.375rem] max-h-[2.375rem] max-w-[2.375rem]">
          <CircularStatRing value={stressPct}>
            <FaBrain className="text-white" />
          </CircularStatRing>
        </StatWidgetCard>
      )}

      {showOxygen && (
        <StatWidgetCard className="h-[2.375rem] w-[2.375rem] min-h-[2.375rem] min-w-[2.375rem] max-h-[2.375rem] max-w-[2.375rem]">
          <CircularStatRing value={oxygenValue}>
            <FaPersonSwimming className="text-white" />
          </CircularStatRing>
        </StatWidgetCard>
      )}
    </div>
  );

  return (
    <>
      <div
        className={twMerge(
          "pointer-events-none fixed z-30 flex min-w-0 shrink-0 items-center transition-[bottom,left,width,max-width] duration-300 ease-out motion-reduce:transition-none",
          showTopBarAboveMinimap && "w-full",
        )}
        style={topBarDockStyle}
      >
        {topBarStrip(showTopBarAboveMinimap)}
      </div>

      <div
        className="pointer-events-none fixed z-20 font-montserrat transition-[left,max-width] duration-300 ease-out motion-reduce:transition-none"
        style={statusDockStyle}
      >
        {statusRowStrip}
      </div>
    </>
  );
};

export default React.memo(PlayerStatus);
