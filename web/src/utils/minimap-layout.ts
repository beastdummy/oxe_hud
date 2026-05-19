import {
  MINIMAP_STACK_GAP_PX,
  STATUS_DOCK_BOTTOM_PX,
  STATUS_ROW_HEIGHT_PX,
} from "@/constants/hud-layout";
import type { MinimapStateInterface } from "@/states/minimap";

export interface ScaledMinimapRect {
  left: number;
  top: number;
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
}

/** Lua sends game resolution pixels; NUI viewport may differ — scale to match. */
export function scaleMinimapToViewport(minimap: MinimapStateInterface): ScaledMinimapRect {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const screenWidth = minimap.screenWidth || viewportWidth;
  const screenHeight = minimap.screenHeight || viewportHeight;

  const scaleX = viewportWidth / screenWidth;
  const scaleY = viewportHeight / screenHeight;

  return {
    left: minimap.left * scaleX,
    top: minimap.top * scaleY,
    width: minimap.width * scaleX,
    height: minimap.height * scaleY,
    viewportWidth,
    viewportHeight,
  };
}

export interface HudDockLayout {
  columnLeft: string;
  columnMaxWidth: string;
  statusBottom: string;
  topBarAboveMinimapBottom: string;
  topBarWidth: string;
}

export function buildHudDockLayout(minimap: MinimapStateInterface): HudDockLayout {
  const rect = scaleMinimapToViewport(minimap);
  const topBarWidthPx = Math.max(0, rect.width);
  const stackGap = minimap.stackGapPx ?? MINIMAP_STACK_GAP_PX;
  const topBarNudge = minimap.topBarNudgePx ?? 0;

  /** Compact column from status: gap → minimap slot → gap → ID bar */
  const topBarBottomPx =
    STATUS_DOCK_BOTTOM_PX +
    STATUS_ROW_HEIGHT_PX +
    stackGap +
    rect.height +
    stackGap +
    topBarNudge;

  return {
    columnLeft: `${rect.left}px`,
    columnMaxWidth: `calc(100vw - ${rect.left}px - 12px)`,
    statusBottom: `${STATUS_DOCK_BOTTOM_PX}px`,
    topBarAboveMinimapBottom: `${topBarBottomPx}px`,
    topBarWidth: `${topBarWidthPx}px`,
  };
}
