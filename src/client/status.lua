local config = lib.require('src.shared.config')
local util = lib.require('src.shared.util')
local cache = lib.require('src.shared.cache')
local compass = lib.require('src.client.compass')

local Status = {
    wasInVehicle = false,
}

local voiceModes = {
    Whisper = 15,
    Normal = 50,
    Shouting = 100,
}

--- Single HUD tick loop (foot + vehicle) to avoid duplicate threads and NUI spam.
function Status.start(interface, framework, seatbeltModule, vehicleModule, minimapModule)
    CreateThread(function()
        while true do
            local ped = PlayerPedId()
            local playerId = PlayerId()
            local talking = NetworkIsPlayerTalking(playerId)
            local voice = 0

            if LocalPlayer.state.proximity then
                voice = voiceModes[LocalPlayer.state.proximity.mode] or 0
            end

            local currentStreet, zone = cache.getLocationLabels(ped)

            local pedArmor = GetPedArmour(ped)
            local pedMaxHealth = GetEntityMaxHealth(ped)
            local pedCurrentHealth = GetEntityHealth(ped)
            local pedHealthPercentage = math.floor(((pedCurrentHealth - 100) / (pedMaxHealth - 100)) * 100)
            pedHealthPercentage = math.max(0, math.min(100, pedHealthPercentage))

            local pedHunger = framework.getPlayerHunger()
            local pedThirst = framework.getPlayerThirst()
            local pedStress = framework.getPlayerStress()
            local pedOxygen = math.floor(GetPlayerUnderwaterTimeRemaining(playerId) * 10)
            local pedStamina = math.floor(100 - GetPlayerSprintStaminaRemaining(playerId))

            local isInVehicle = IsPedInAnyVehicle(ped, false)
            local isSeatbeltOn = seatbeltModule.isSeatbeltOn()
            local harnessOn = seatbeltModule.getState().harness

            if isInVehicle then
                if not Status.wasInVehicle then
                    util.applyMinimapComponentPositions()
                    util.invalidateMinimapLayout()
                end
                DisplayRadar(true)
            else
                DisplayRadar(_G.minimapVisible)
                if Status.wasInVehicle then
                    vehicleModule.onExitVehicle(interface)
                end
            end

            Status.wasInVehicle = isInVehicle

            local hungerVal = type(pedHunger) == 'number' and pedHunger or 100
            local thirstVal = type(pedThirst) == 'number' and pedThirst or 100
            local stressVal = type(pedStress) == 'number' and pedStress or 0
            local staminaVal = type(pedStamina) == 'number' and pedStamina or 100
            local oxygenVal = type(pedOxygen) == 'number' and pedOxygen or 100
            local showMinimap = isInVehicle or _G.minimapVisible

            local globalPayload = {
                minimap = minimapModule.getLayout(),
                player = {
                    health = pedHealthPercentage,
                    armor = pedArmor,
                    hunger = hungerVal,
                    thirst = thirstVal,
                    stress = stressVal,
                    oxygen = oxygenVal,
                    stamina = staminaVal,
                    streetLabel = currentStreet,
                    areaLabel = zone,
                    heading = compass.getDirection(),
                    voice = voice,
                    mic = talking,
                    isSeatbeltOn = isSeatbeltOn,
                    isHarnessOn = harnessOn,
                    isInVehicle = isInVehicle,
                    showMinimap = showMinimap,
                    serverId = GetPlayerServerId(playerId),
                },
            }

            interface:messageGlobalIfChanged(globalPayload)

            if isInVehicle then
                local vehiclePayload = vehicleModule.collectState(ped)
                if vehiclePayload then
                    interface:messageVehicleIfChanged(vehiclePayload)
                end
            end

            Wait(isInVehicle and config.tickMsInVehicle or config.tickMsOnFoot)
        end
    end)
end

return Status
