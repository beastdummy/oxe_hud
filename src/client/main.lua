if IsDuplicityVersion() then
    return
end

local config = lib.require('src.shared.config')
local interface = lib.require('src.client.interface')
local framework = lib.require('src.client.framework')
local seatbelt = lib.require('src.client.seatbelt')
local status = lib.require('src.client.status')
local vehicle = lib.require('src.client.vehicle')
local minimap = lib.require('src.client.minimap')
local util = lib.require('src.shared.util')

_G.minimapVisible = config.minimapAlways

framework.init(interface)
seatbelt.init()
status.start(interface, framework, seatbelt, vehicle, minimap)
minimap.init(interface)

exports('toggleHud', function(state)
    interface:toggle(state)
    if type(state) == 'boolean' then
        DisplayRadar(state)
    end
end)

exports('toggleMap', function(state)
    _G.minimapVisible = state
    DisplayRadar(state)
end)

RegisterCommand('togglehud', function()
    interface:toggle()
end, false)

local isPauseMenuOpen = false
CreateThread(function()
    while true do
        local pauseOpen = IsPauseMenuActive()
        if pauseOpen ~= isPauseMenuOpen then
            isPauseMenuOpen = pauseOpen
            interface:toggle(not pauseOpen)
        end
        Wait(isPauseMenuOpen and 250 or 500)
    end
end)

interface:on('APP_LOADED', function(_, cb)
    interface.store.status.app.loaded = true

    cb({
        config = config,
        minimap = minimap.getLayout(),
    })

    interface:toggle(framework.isCharacterReady())
    CreateThread(function()
        minimap.setup()
        util.invalidateMinimapLayout()
        Wait(100)
        interface:messageGlobalIfChanged({
            minimap = minimap.getLayout(),
            player = {
                health = 100,
                armor = 0,
                hunger = 100,
                thirst = 100,
                stress = 0,
                oxygen = 100,
                stamina = 100,
                streetLabel = '',
                areaLabel = '',
                heading = ' ',
                voice = 0,
                mic = false,
                isSeatbeltOn = false,
                isHarnessOn = false,
                isInVehicle = false,
                showMinimap = config.minimapAlways,
                serverId = GetPlayerServerId(PlayerId()),
            },
        })
    end)
    minimap.applyVisibility(config.minimapAlways)
end)

CreateThread(function()
    for _ = 1, 12 do
        Wait(500)
        if framework.isCharacterReady() then
            interface:toggle(true)
            return
        end
    end
end)
