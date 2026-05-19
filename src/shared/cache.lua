---@class OxeHudCache
local cache = {
    location = { street = '', zone = '', updatedAt = 0 },
    fuel = { level = 0, vehicle = 0, updatedAt = 0 },
}

local LOCATION_INTERVAL_MS = 1500
local FUEL_INTERVAL_MS = 2000

---@param ped number
---@return string street
---@return string zone
function cache.getLocationLabels(ped)
    local now = GetGameTimer()
    if now - cache.location.updatedAt < LOCATION_INTERVAL_MS then
        return cache.location.street, cache.location.zone
    end

    local coords = GetEntityCoords(ped)
    local streetHash = GetStreetNameAtCoord(coords.x, coords.y, coords.z)
    cache.location.street = GetStreetNameFromHashKey(streetHash)
    cache.location.zone = GetLabelText(GetNameOfZone(coords.x, coords.y, coords.z))
    cache.location.updatedAt = now

    return cache.location.street, cache.location.zone
end

---@param vehicle number
---@return number fuel 0-100
function cache.getVehicleFuelLevel(vehicle)
    if vehicle == 0 then
        return 0
    end

    local now = GetGameTimer()
    if cache.fuel.vehicle == vehicle and now - cache.fuel.updatedAt < FUEL_INTERVAL_MS then
        return cache.fuel.level
    end

    local functions = lib.require('src.shared.functions')
    local raw = functions.getVehicleFuel(vehicle)
    cache.fuel.level = math.max(0, math.min(math.floor(raw or 0), 100))
    cache.fuel.vehicle = vehicle
    cache.fuel.updatedAt = now

    return cache.fuel.level
end

function cache.resetFuel()
    cache.fuel.vehicle = 0
    cache.fuel.updatedAt = 0
end

return cache
