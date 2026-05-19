local Seatbelt = {
    dirty = true,
    seatbelt = false,
    harness = false,
}

local function refresh()
    Seatbelt.seatbelt = LocalPlayer.state.seatbelt == true
    Seatbelt.harness = LocalPlayer.state.harness == true
    Seatbelt.dirty = false
end

function Seatbelt.init()
    refresh()

    local serverId = cache and cache.serverId or GetPlayerServerId(PlayerId())
    local bagFilter = ('player:%s'):format(serverId)

    AddStateBagChangeHandler('seatbelt', bagFilter, function(_, _, value)
        Seatbelt.seatbelt = value == true
        Seatbelt.dirty = true
    end)

    AddStateBagChangeHandler('harness', bagFilter, function(_, _, value)
        Seatbelt.harness = value == true
        Seatbelt.dirty = true
    end)

    AddEventHandler('seatbelt:client:ToggleSeatbelt', function()
        refresh()
        Seatbelt.dirty = true
    end)
end

function Seatbelt.getState()
    if Seatbelt.dirty then
        refresh()
    end
    return {
        seatbelt = Seatbelt.seatbelt,
        harness = Seatbelt.harness,
    }
end

function Seatbelt.isSeatbeltOn()
    return Seatbelt.getState().seatbelt
end

return Seatbelt
