import type { MinimapStateInterface } from "@/states/minimap";
import type { PlayerStateInterface } from "@/states/player";
import type { VehicleStateInterface } from "@/states/vehicle";

/** Avoids JSON.stringify on every Lua tick (~3 Hz); same semantics as deep equality for these flat payloads. */
export function playerStatesEqual(a: PlayerStateInterface, b: PlayerStateInterface): boolean {
  return (
    a.health === b.health &&
    a.armor === b.armor &&
    a.hunger === b.hunger &&
    a.thirst === b.thirst &&
    a.stress === b.stress &&
    a.oxygen === b.oxygen &&
    a.stamina === b.stamina &&
    a.streetLabel === b.streetLabel &&
    a.areaLabel === b.areaLabel &&
    a.heading === b.heading &&
    a.voice === b.voice &&
    a.mic === b.mic &&
    a.isSeatbeltOn === b.isSeatbeltOn &&
    a.isHarnessOn === b.isHarnessOn &&
    a.isInVehicle === b.isInVehicle &&
    a.showMinimap === b.showMinimap &&
    a.serverId === b.serverId
  );
}

export function minimapStatesEqual(a: MinimapStateInterface, b: MinimapStateInterface): boolean {
  return (
    a.width === b.width &&
    a.height === b.height &&
    a.left === b.left &&
    a.top === b.top &&
    a.screenWidth === b.screenWidth &&
    a.screenHeight === b.screenHeight &&
    a.stackGapPx === b.stackGapPx &&
    a.topBarNudgePx === b.topBarNudgePx
  );
}

export function vehicleStatesEqual(a: VehicleStateInterface, b: VehicleStateInterface): boolean {
  return (
    a.speed === b.speed &&
    a.rpm === b.rpm &&
    a.engineState === b.engineState &&
    a.engineHealth === b.engineHealth &&
    a.gears === b.gears &&
    a.currentGear === b.currentGear &&
    a.fuel === b.fuel &&
    a.nos === b.nos &&
    a.speedUnit === b.speedUnit &&
    a.headlights === b.headlights
  );
}
