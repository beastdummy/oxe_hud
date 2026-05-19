import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";

export interface PlayerStateInterface {
  health: number;
  armor: number;
  /** From framework (ox:statusTick, etc.); may be absent before first tick */
  hunger?: number;
  thirst?: number;
  stress?: number | string;
  oxygen: number;
  stamina: number;
  streetLabel: string;
  areaLabel: string;
  heading: string;
  isSeatbeltOn: boolean;
  isHarnessOn?: boolean;
  isInVehicle: boolean;
  /** True when GTA radar/minimap is shown (vehicle or `toggleMap` / config). */
  showMinimap: boolean;
  mic: boolean;
  /** Proximity / voice range 0–100 when `proximity` state exists */
  voice: number;
  /** Server-assigned player id (tab list) */
  serverId: number;
}

const mockPlayerState: PlayerStateInterface = {
  health: 60,
  armor: 70,
  hunger: 100,
  thirst: 100,
  oxygen: 100,
  stamina: 100,
  stress: 0,
  voice: 50,
  streetLabel: "Vinewood Blvd",
  areaLabel: "Downtown Vinewood",
  heading: "NW",
  isSeatbeltOn: false,
  isInVehicle: true,
  showMinimap: true,
  mic: false,
  serverId: 1950,
};

const playerState = atom<PlayerStateInterface>(mockPlayerState);

export const usePlayerState = () => useAtomValue(playerState);
export const useSetPlayerState = () => useSetAtom(playerState);
export const usePlayerStateStore = () => useAtom(playerState);
