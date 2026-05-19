local common = lib.require('src.common.index')
local resource = common.resource

lib.versionCheck(resource.versionCheck)

CreateThread(function()
    assert(GetResourceState('ox_lib') == 'started', ('%s: ox_lib must be started before %s.'):format(resource.name, resource.name))
    assert(
        lib.checkDependency('ox_lib', resource.dependencies.ox_lib, true),
        ('%s: upgrade ox_lib to %s or higher.'):format(resource.name, resource.dependencies.ox_lib)
    )
    lib.checkDependency('qbx_core', resource.dependencies.qbx_core, false)
    lib.checkDependency('qbx_seatbelt', resource.dependencies.qbx_seatbelt, false)

    if GetResourceState('qbx_core') ~= 'started' then
        lib.print.warn(('%s: qbx_core is not started. Player needs and HUD visibility may not work.'):format(resource.name))
    end

    if GetResourceState('qbx_seatbelt') ~= 'started' then
        lib.print.warn(('%s: qbx_seatbelt is not started. Seatbelt icons will not update from seatbelt state.'):format(resource.name))
    end
end)
