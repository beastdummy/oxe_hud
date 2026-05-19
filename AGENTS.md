# AGENTS.md - OXE HUD



Recurso FiveM: HUD modular para **Qbox** + **ox_lib** + **qbx_seatbelt**.



## Documentación local



- `../../DOCS/fivem-lls-addon`

- `../../DOCS/ox_types`

- `../../DOCS/qbox-docs`

- `../../DOCS/qbx_seatbelt`

- `../../DOCS/oxe_hud` (referencia visual del antecesor)



## Reglas



1. No inventar eventos, exports ni APIs.

2. Cinturón: solo lectura de `state.seatbelt` / `state.harness` y `seatbelt:client:ToggleSeatbelt`.

3. No duplicar lógica de `qbx_seatbelt` (toggle, sonidos, arnés).

4. Stack: Lua cliente/servidor, ox_lib, NUI (Preact en `web/`).



## Estructura del recurso



```txt

oxe_hud/

├─ fxmanifest.lua

├─ config/shared.lua

├─ src/client/index.lua, main.lua, interface.lua, framework.lua, seatbelt.lua, status.lua, vehicle.lua, minimap.lua, compass.lua

├─ src/common/index.lua, constants.lua, resource.lua

├─ src/shared/config.lua, util.lua, cache.lua, functions.lua

├─ src/server/index.lua, main.lua

├─ locales/en.json, es.json

├─ stream/   # squaremap.ytd, minimap.ytd, minimap.gfx

├─ dist/     # npm run build en web/

└─ web/

```



## Build



```bash

cd web && npm install && npm run build

```



## server.cfg



```cfg

ensure ox_lib

ensure qbx_core

ensure qbx_seatbelt

ensure oxe_hud

```

