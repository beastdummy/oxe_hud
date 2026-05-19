return {
    framework = 'qbx',
    speedUnit = 'kph', -- 'mph' | 'kph'
    minimapAlways = false,
    debug = false,
    useSkewedStyle = false,
    skewAmount = 15,
    -- HUD tick intervals (ms). In vehicle uses one loop for status + car HUD.
    tickMsOnFoot = 300,
    tickMsInVehicle = 100,

    -- Fine-tune HUD / minimap alignment.
    layout = {
        -- Vertical gap (px): status <-> minimap <-> ID bar (NUI stack).
        stackGapPx = 2,
        -- Nudge ID bar down/up (px). 0 keeps strict stack alignment.
        topBarNudgePx = 0,
        -- Native minimap Y (in this setup, less negative tends to move it lower).
        minimapPosY = 0.035,
        leftOffsetPx = 0,
        topOffsetPx = 0,
        widthOffsetPx = 0,
        -- Minimap rect height correction for NUI stack.
        heightOffsetPx = 0,
    },
}
