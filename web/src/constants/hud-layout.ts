/** Shared vertical gap: status ↔ minimap ↔ ID bar (must match `config.layout.stackGapPx`) */
export const MINIMAP_STACK_GAP_PX = 2;

/** Approximate height (px) of the status row (HP + rings); aligns Car HUD baseline */
export const STATUS_ROW_HEIGHT_PX = 58;

/** Height (px) of ID / time top strip — matches `h-[2.375rem]` */
export const TOP_BAR_HEIGHT_PX = 38;

/** Gap (px) between foot top strip and status row when minimap is hidden.
 * Can be negative to compensate STATUS_ROW_HEIGHT approximation.
 */
export const FOOT_TOP_BAR_GAP_ABOVE_STATUS_PX = -10;

/** Fixed distance from viewport bottom for the status row (matches Tailwind bottom-6) */
export const STATUS_DOCK_BOTTOM_PX = 24;
