return {
    getVehicleFuel = function(currentVehicle)
        if GetResourceState('ox_fuel') == 'started' then
            return Entity(currentVehicle).state.fuel
        elseif GetResourceState('ps-fuel') == 'started' then
            return exports['ps-fuel']:GetFuel(currentVehicle)
        elseif GetResourceState('cdn-fuel') == 'started' then
            return exports['cdn-fuel']:GetFuel(currentVehicle)
        elseif GetResourceState('LegacyFuel') == 'started' then
            return exports['LegacyFuel']:GetFuel(currentVehicle)
        end
        return GetVehicleFuelLevel(currentVehicle)
    end,

    getNosLevel = function(_currentVehicle)
        return 0
    end,
}
