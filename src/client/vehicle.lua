local config = lib.require('src.shared.config')
local util = lib.require('src.shared.util')
local cache = lib.require('src.shared.cache')
local functions = lib.require('src.shared.functions')
local common = lib.require('src.common.index')
local constants = common.constants

local Vehicle = {
    hudComponentsHidden = false,
}

local function hideNativeVehicleHudComponents()
    if Vehicle.hudComponentsHidden then
        return
    end
    for i = 1, #constants.hiddenHudComponents do
        SetHudComponentPosition(constants.hiddenHudComponents[i], 999999.0, 999999.0)
    end
    Vehicle.hudComponentsHidden = true
end

---@param ped number
---@return table|nil
function Vehicle.collectState(ped)
    if not IsPedInAnyVehicle(ped, false) then
        return nil
    end

    hideNativeVehicleHudComponents()

    local vehicle = GetVehiclePedIsIn(ped, false)
    if vehicle == 0 then
        return nil
    end

    local vehicleType = GetVehicleTypeRaw(vehicle)
    local engineHealth = util.convertEngineHealthToPercentage(GetVehicleEngineHealth(vehicle))
    local noslevel = math.floor(functions.getNosLevel(vehicle) or 0)
    local fuel = cache.getVehicleFuelLevel(vehicle)
    local engineState = GetIsVehicleEngineRunning(vehicle)
    local highGear = GetVehicleHighGear(vehicle)
    local currentGear = GetVehicleDashboardCurrentGear()
    local newGears = highGear == 1 and 0 or highGear
    local _, lightsOn, highbeamsOn = GetVehicleLightsState(vehicle)

    local gearString = 'N'
    if not engineState then
        gearString = ''
    elseif currentGear == 0 and GetEntitySpeed(vehicle) > 0 then
        gearString = 'R'
    elseif currentGear == 1 and GetEntitySpeed(vehicle) < 0.1 and engineState then
        gearString = 'N'
    elseif currentGear == 1 then
        gearString = '1'
    elseif currentGear > 1 then
        gearString = tostring(math.floor(currentGear))
    end

    if highGear == 1 then
        gearString = ''
    end

    local speed
    if string.lower(config.speedUnit) == 'kph' then
        speed = math.floor(GetEntitySpeed(vehicle) * 3.6)
    else
        speed = math.floor(GetEntitySpeed(vehicle) * 2.236936)
    end

    local rpm
    if vehicleType == 8 then
        rpm = math.min(speed / 150, 1) * 100
    else
        rpm = util.convertRpmToPercentage(GetVehicleCurrentRpm(vehicle))
    end

    local headlights = (lightsOn and highbeamsOn) and 100 or ((lightsOn or highbeamsOn) and 50 or 0)

    return {
        speedUnit = config.speedUnit,
        speed = speed,
        rpm = rpm,
        engineHealth = engineHealth,
        engineState = engineState,
        gears = newGears,
        currentGear = gearString,
        fuel = fuel,
        nos = noslevel,
        headlights = headlights,
    }
end

function Vehicle.onExitVehicle(interface)
    cache.resetFuel()
    interface:resetVehicleCache()
end

return Vehicle
