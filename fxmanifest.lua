fx_version 'cerulean'
game 'gta5'

name 'oxe_hud'
author 'OXE'
version '1.0.0'
description 'Modular HUD for Qbox + ox_lib + qbx_seatbelt'

ox_lib 'locale'

shared_scripts {
    '@ox_lib/init.lua',
}

client_scripts {
    '@qbx_core/modules/lib.lua',
    'src/client/index.lua',
}

server_script 'src/server/index.lua'

ui_page 'dist/index.html'

files {
    'dist/index.html',
    'dist/assets/*.js',
    'dist/assets/*.css',
    'locales/*.json',
    'config/shared.lua',
    'src/**/*.lua',
}

--- stream/minimap.gfx, minimap.ytd, squaremap.ytd — loaded automatically from stream/

lua54 'yes'
use_experimental_fxv2_oal 'yes'
nui_callback_strict_mode 'true'

dependencies {
    'ox_lib',
    'qbx_core',
}
