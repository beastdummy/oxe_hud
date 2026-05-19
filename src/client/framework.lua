local Framework = {
    values = {},
}

---@param key string
---@return number?
local function stateNumber(key)
    local value = LocalPlayer.state[key]
    if type(value) == 'number' then
        return value
    end
end

local function syncFromState(self)
    self.values.hunger = stateNumber('hunger')
    self.values.thirst = stateNumber('thirst')
    self.values.stress = stateNumber('stress')
end

function Framework.init(interface)
    Framework.interface = interface
    syncFromState(Framework)

    local serverId = cache and cache.serverId or GetPlayerServerId(PlayerId())
    local bagFilter = ('player:%s'):format(serverId)

    for _, key in ipairs({ 'hunger', 'thirst', 'stress' }) do
        AddStateBagChangeHandler(key, bagFilter, function(_, _, value)
            if type(value) == 'number' then
                Framework.values[key] = value
            end
        end)
    end

    RegisterNetEvent('hud:client:UpdateNeeds', function(hunger, thirst)
        if type(hunger) == 'number' then
            Framework.values.hunger = hunger
        end
        if type(thirst) == 'number' then
            Framework.values.thirst = thirst
        end
    end)

    RegisterNetEvent('hud:client:UpdateStress', function(stress)
        if type(stress) == 'number' then
            Framework.values.stress = stress
        end
    end)

    RegisterNetEvent('qbx_core:client:onSetMetaData', function(key, _, newValue)
        if (key == 'hunger' or key == 'thirst' or key == 'stress') and type(newValue) == 'number' then
            Framework.values[key] = newValue
        end
    end)

    AddEventHandler('QBCore:Client:OnPlayerLoaded', function()
        interface:toggle(true)
    end)

    RegisterNetEvent('qbx_core:client:playerLoggedOut', function()
        interface:toggle(false)
    end)
end

function Framework.isCharacterReady()
    return LocalPlayer.state.isLoggedIn == true
end

function Framework.getPlayerHunger()
    return stateNumber('hunger') or Framework.values.hunger
end

function Framework.getPlayerThirst()
    return stateNumber('thirst') or Framework.values.thirst
end

function Framework.getPlayerStress()
    return stateNumber('stress') or Framework.values.stress
end

return Framework
