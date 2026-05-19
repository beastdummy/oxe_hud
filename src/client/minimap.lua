local util = lib.require('src.shared.util')

local Minimap = {}

function Minimap.init(_interface)
    -- reserved for future hooks
end

function Minimap.getLayout()
    return util.getMinimapLayout()
end

function Minimap.calculateSizeAndPosition()
    return Minimap.getLayout()
end

function Minimap.setup()
    util.setupMinimap()
end

function Minimap.applyVisibility(state)
    _G.minimapVisible = state
    DisplayRadar(state)
end

return Minimap
