local util = lib.require('src.shared.util')

local headingRanges = {
    { min = 315, max = 360, dir = 'N' },
    { min = 0, max = 45, dir = 'N' },
    { min = 45, max = 135, dir = 'E' },
    { min = 135, max = 225, dir = 'S' },
    { min = 225, max = 315, dir = 'W' },
}

---@return string
local function getCompassDirection()
    local camRot = GetGameplayCamRot(0)
    local heading = util.round(360.0 - ((camRot.z + 360.0) % 360.0))

    for _, range in ipairs(headingRanges) do
        if heading >= range.min and heading < range.max then
            return range.dir
        end
    end

    return ' '
end

return {
    getDirection = getCompassDirection,
}
