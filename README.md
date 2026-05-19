# oxe_hud

HUD moderno y ligero para **FiveM** pensado para servidores **Qbox**: limpio para jugadores, configurable para dueños y con API simple para desarrolladores.

## Dependencias

- [ox_lib](https://github.com/overextended/ox_lib) (obligatorio)
- [qbx_core](https://github.com/Qbox-project/qbx_core)
- [qbx_seatbelt](https://github.com/Qbox-project/qbx_seatbelt) (estado de cinturón/arnés; el HUD solo lee `state.seatbelt` / `state.harness`)

## server.cfg

```cfg
ensure ox_lib
ensure qbx_core
ensure qbx_seatbelt
ensure oxe_hud
```

## Build de la UI

```bash
cd web
npm install
npm run build
```

La salida va a `dist/` en la raíz del recurso.

## Minimapa (stream)

La carpeta [`stream/`](stream/) incluye los assets del radar cuadrado del antecesor:

- `squaremap.ytd` — textura usada por `src/shared/util.lua` (`RequestStreamedTextureDict('squaremap')`)
- `minimap.ytd`, `minimap.gfx` — máscara/UI del minimapa nativo

FiveM carga automáticamente los archivos en `stream/`; no hace falta declararlos en `fxmanifest.lua`. Reinicia el recurso tras copiar o actualizar estos archivos.

El HUD NUI usa la misma posición que el minimapa nativo (`GetScriptGfxPosition` + `minimapOffset` en ultrawide). La NUI convierte a `vw`/`vh` con `screenWidth` / `screenHeight` del juego. Ajuste fino en `config/shared.lua` → `layout.*OffsetPx`.

## Configuración

Configuración:

- [config/shared.lua](config/shared.lua)

El recurso consume la configuración desde `src/shared/config.lua` (puente a `config/shared.lua`).

| Clave | Descripción |
|-------|-------------|
| `framework` | `qbx` (fijo en este recurso) |
| `speedUnit` | `kph` o `mph` |
| `minimapAlways` | Mostrar radar fuera del vehículo |
| `debug` | Logs extra en cliente |
| `useSkewedStyle` | Perspectiva en HUD de vehículo |
| `skewAmount` | Grados de skew (10–20 típico) |
| `tickMsOnFoot` | Intervalo del HUD a pie (ms), por defecto `300` |
| `tickMsInVehicle` | Intervalo en vehículo (ms), por defecto `100` |

Combustible y NOS: [src/shared/functions.lua](src/shared/functions.lua).

### Rendimiento

- Un solo bucle cliente (status + vehículo), sin segundo `CreateThread` en vehículo.
- `SendNUIMessage` solo si los datos cambian (como qbx_hud).
- Minimapa: layout cacheado hasta cambiar resolución.
- Calle/zona: cada 1,5 s; combustible: cada 2 s por vehículo.
- Barras nativas vida/armadura: scaleform cada 50 ms (no cada frame).

## Integración cinturón

El HUD **no** implementa lógica de cinturón. Usa:

- `LocalPlayer.state.seatbelt`
- `LocalPlayer.state.harness`
- Evento local `seatbelt:client:ToggleSeatbelt` (solo escucha)

Sonidos y tecla **B**: `qbx_seatbelt`.

## API pública

### Exports (cliente)

- `exports.oxe_hud:toggleHud(state)` — `true` / `false` / sin argumento alterna
- `exports.oxe_hud:toggleMap(state)` — controla `_G.minimapVisible` y `DisplayRadar`

## Comando

- `/togglehud` — alterna visibilidad del HUD

## Estructura

```txt
oxe_hud/
├─ fxmanifest.lua
├─ config/shared.lua
├─ src/client/index.lua, main.lua, interface.lua, framework.lua, seatbelt.lua, status.lua, vehicle.lua, minimap.lua, compass.lua
├─ src/common/index.lua, constants.lua, resource.lua
├─ src/shared/config.lua, util.lua, cache.lua, functions.lua
├─ src/server/index.lua, main.lua
├─ locales/en.json, es.json
├─ stream/        # squaremap + minimapa (YTD/GFX)
├─ dist/          # build NUI
└─ web/           # fuentes TypeScript
```
