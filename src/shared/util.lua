local config = lib.require('src.shared.config')

local util = {}

local cachedMinimapLayout = nil
local cachedResX, cachedResY = 0, 0
local cachedAspectKey = 0

local HEALTH_ARMOUR_TICK_MS = 50
local DEFAULT_ASPECT = 1920 / 1080

--- Must match `SetMinimapComponentPosition('minimap', ...)` in setupMinimap.
local MINIMAP_NORM_WIDTH = 0.1638
local MINIMAP_NORM_HEIGHT = 0.183
local DEFAULT_MINIMAP_POS_Y = 0.02
local MINIMAP_GFX_X = 0.0
--- Offset from `minimapPosY` to the gfx probe Y (derived from DOCS -0.047 / -0.229888 pair).
local MINIMAP_GFX_Y_FROM_POS = -0.180888

---@return number
function util.getMinimapOffset()
    local resX, resY = GetActiveScreenResolution()
    local aspectRatio = resX / resY

    if aspectRatio > DEFAULT_ASPECT then
        return ((DEFAULT_ASPECT - aspectRatio) / 3.6) - 0.008
    end

    return 0.0
end

---@param resX number
---@param resY number
---@return integer
local function aspectCacheKey(resX, resY)
    return math.floor((resX / resY) * 1000)
end

---@param num number
---@param numDecimalPlaces number?
---@return integer
function util.round(num, numDecimalPlaces)
    local mult = 10 ^ (numDecimalPlaces or 0)
    return math.floor(num + 0.5 * mult)
end

function util.convertRpmToPercentage(value)
    local percentage = math.ceil(value * 10000 - 2001) / 80
    return math.max(0, math.min(percentage, 100))
end

function util.convertEngineHealthToPercentage(value)
    local clampedValue = math.max(0, math.min(value, 1000))
    return math.floor((clampedValue / 1000) * 100 + 0.5)
end

---@return number
local function getMinimapPosY()
    local layoutCfg = config.layout or {}
    return layoutCfg.minimapPosY or DEFAULT_MINIMAP_POS_Y
end

---@return number
local function getMinimapGfxY()
    return getMinimapPosY() + MINIMAP_GFX_Y_FROM_POS
end

--- Re-apply native minimap layout (stream minimap.gfx can reset component positions).
function util.applyMinimapComponentPositions()
    local minimapPosY = getMinimapPosY()
    local minimapOffset = util.getMinimapOffset()
    local maskY = minimapPosY + 0.047
    local blurY = minimapPosY + 0.072

    SetMinimapComponentPosition('minimap', 'L', 'B', 0.0 + minimapOffset, minimapPosY, MINIMAP_NORM_WIDTH, MINIMAP_NORM_HEIGHT)
    SetMinimapComponentPosition('minimap_mask', 'L', 'B', 0.0 + minimapOffset, maskY, 0.128, 0.20)
    SetMinimapComponentPosition('minimap_blur', 'L', 'B', -0.01 + minimapOffset, blurY, 0.262, 0.300)
end

---@return table
function util.calculateMinimapSizeAndPosition()
    SetBigmapActive(false, false)

    local resX, resY = GetActiveScreenResolution()
    local layoutCfg = config.layout or {}
    local offset = util.getMinimapOffset()
    local aspectRatio = GetAspectRatio(false)

    local width = resX / (3.48 * aspectRatio) + (layoutCfg.widthOffsetPx or 0)
    local height = resY / 5.55 + (layoutCfg.heightOffsetPx or 0)

    local minimapRawX, minimapRawY

    SetScriptGfxAlign(string.byte('L'), string.byte('B'))

    if IsBigmapActive() then
        minimapRawX, minimapRawY = GetScriptGfxPosition(offset, 0.022 + -0.435416666)
        width = resX / (2.52 * aspectRatio)
        height = resY / 2.4374
    else
        minimapRawX, minimapRawY = GetScriptGfxPosition(MINIMAP_GFX_X + offset, getMinimapGfxY())
    end

    ResetScriptGfxAlign()

    local left = (minimapRawX * resX) + (layoutCfg.leftOffsetPx or 0)
    --- Same as DOCS: webTop = minimapRawY * resY (distance from top of screen to minimap top).
    local top = (minimapRawY * resY) + (layoutCfg.topOffsetPx or 0)

    return {
        top = top,
        left = left,
        height = height,
        width = width,
        screenWidth = resX,
        screenHeight = resY,
        stackGapPx = layoutCfg.stackGapPx or 2,
        topBarNudgePx = layoutCfg.topBarNudgePx or 0,
    }
end

function util.invalidateMinimapLayout()
    cachedMinimapLayout = nil
    cachedResX = 0
    cachedResY = 0
    cachedAspectKey = 0
end

function util.getMinimapLayout()
    local resX, resY = GetActiveScreenResolution()
    local aspectKey = aspectCacheKey(resX, resY)

    if cachedMinimapLayout and cachedResX == resX and cachedResY == resY and cachedAspectKey == aspectKey then
        return cachedMinimapLayout
    end

    cachedMinimapLayout = util.calculateMinimapSizeAndPosition()
    cachedResX = resX
    cachedResY = resY
    cachedAspectKey = aspectKey
    return cachedMinimapLayout
end

function util.preventBigmapFromStayingActive()
    local timeout = 0
    while timeout < 10000 do
        SetBigmapActive(false, false)
        timeout = timeout + 1000
        Wait(1000)
    end
end

function util.setupMinimap()
    util.invalidateMinimapLayout()

    RequestStreamedTextureDict('squaremap', false)
    while not HasStreamedTextureDictLoaded('squaremap') do
        Wait(100)
    end

    SetMinimapClipType(0)
    AddReplaceTexture('platform:/textures/graphics', 'radarmasksm', 'squaremap', 'radarmasksm')
    AddReplaceTexture('platform:/textures/graphics', 'radarmask1g', 'squaremap', 'radarmasksm')

    util.applyMinimapComponentPositions()

    SetBlipAlpha(GetNorthRadarBlip(), 0)
    SetBigmapActive(true, false)
    SetMinimapClipType(0)
    CreateThread(util.preventBigmapFromStayingActive)

    --- stream/minimap.gfx can reset positions after bigmap.
    CreateThread(function()
        Wait(800)
        util.applyMinimapComponentPositions()
        util.invalidateMinimapLayout()
    end)

    util.getMinimapLayout()

    if not _G.minimapVisible then
        DisplayRadar(false)
    end
end

CreateThread(function()
    local minimap = RequestScaleformMovie('minimap')
    SetRadarBigmapEnabled(false, false)
    while true do
        BeginScaleformMovieMethod(minimap, 'SETUP_HEALTH_ARMOUR')
        ScaleformMovieMethodAddParamInt(3)
        EndScaleformMovieMethod()
        Wait(HEALTH_ARMOUR_TICK_MS)
    end
end)

return util
