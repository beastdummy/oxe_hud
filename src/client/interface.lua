if not _G.interface then
    local Interface = {
        store = {
            status = { app = { loaded = false } },
            visibility = { app = false },
            callbacks = {},
        },
        lastGlobal = nil,
        lastVehicle = nil,
    }

    Interface.__index = Interface

    local function minimapEqual(a, b)
        if not a or not b then
            return a == b
        end
        return a.top == b.top
            and a.left == b.left
            and a.width == b.width
            and a.height == b.height
            and a.screenWidth == b.screenWidth
            and a.screenHeight == b.screenHeight
    end

    local function playerEqual(a, b)
        if not a or not b then
            return a == b
        end
        return a.health == b.health
            and a.armor == b.armor
            and a.hunger == b.hunger
            and a.thirst == b.thirst
            and a.stress == b.stress
            and a.oxygen == b.oxygen
            and a.stamina == b.stamina
            and a.streetLabel == b.streetLabel
            and a.areaLabel == b.areaLabel
            and a.heading == b.heading
            and a.voice == b.voice
            and a.mic == b.mic
            and a.isSeatbeltOn == b.isSeatbeltOn
            and a.isHarnessOn == b.isHarnessOn
            and a.isInVehicle == b.isInVehicle
            and a.showMinimap == b.showMinimap
            and a.serverId == b.serverId
    end

    local function globalPayloadEqual(a, b)
        if not a or not b then
            return a == b
        end
        return minimapEqual(a.minimap, b.minimap) and playerEqual(a.player, b.player)
    end

    local function vehicleEqual(a, b)
        if not a or not b then
            return a == b
        end
        return a.speedUnit == b.speedUnit
            and a.speed == b.speed
            and a.rpm == b.rpm
            and a.engineHealth == b.engineHealth
            and a.engineState == b.engineState
            and a.gears == b.gears
            and a.currentGear == b.currentGear
            and a.fuel == b.fuel
            and a.nos == b.nos
            and a.headlights == b.headlights
    end

    function Interface.new()
        local self = setmetatable({}, Interface)
        self:registerInitialCallbacks()
        return self
    end

    function Interface:message(action, data)
        SendNUIMessage({ action = action, data = data })
    end

    ---@param payload { minimap: table, player: table }
    function Interface:messageGlobalIfChanged(payload)
        if globalPayloadEqual(self.lastGlobal, payload) then
            return false
        end
        self.lastGlobal = payload
        self:message('state::global::set', payload)
        return true
    end

    ---@param payload table
    function Interface:messageVehicleIfChanged(payload)
        if vehicleEqual(self.lastVehicle, payload) then
            return false
        end
        self.lastVehicle = payload
        self:message('state::vehicle::set', payload)
        return true
    end

    function Interface:resetVehicleCache()
        self.lastVehicle = nil
    end

    function Interface:toggle(state)
        local newState = not self.store.visibility.app
        if type(state) == 'boolean' then
            newState = state
        end
        self.store.visibility.app = newState
        self:message('state::visibility::app::set', newState)
    end

    function Interface:registerInitialCallbacks()
        self:on('state::visibility::app::sync', function(visible, cb)
            self.store.visibility.app = visible
            cb(true)
        end)
    end

    function Interface:on(event, callback)
        if not self.store.callbacks[event] then
            self.store.callbacks[event] = {}
            RegisterNuiCallback(event, function(data, cb)
                for i = 1, #self.store.callbacks[event] do
                    local handler = self.store.callbacks[event][i]
                    if handler then
                        local ok, err = pcall(handler, data, cb)
                        if not ok then
                            lib.print.error('[oxe_hud] NUI callback error:', err)
                        end
                    end
                end
            end)
        end
        local index = #self.store.callbacks[event] + 1
        self.store.callbacks[event][index] = callback
        return index
    end

    _G.interface = Interface.new()
end

return _G.interface
