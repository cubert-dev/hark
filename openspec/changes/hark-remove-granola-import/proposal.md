# Proposal: hark-remove-granola-import

## Why

Hark existe para no depender de Granola con las reuniones del equipo. Aun así, el código trae un
importador de Granola con dos caminos: uno lee la base local de la app si está instalada, y el otro
**inicia sesión por OAuth contra `mcp-auth.granola.ai` y descarga reuniones de `public-api.granola.ai`**.
Es la única parte de Hark que habla con un servicio de Granola y contradice el motivo por el que se
hizo el fork. Hugo pidió quitarla.

## What Changes

- **BREAKING** (para quien usara la función): desaparece la importación desde Granola — la sección de
  Ajustes, el paso del onboarding, el anuncio que la ofrece y los manejadores IPC que la ejecutan.
- Se eliminan el cliente OAuth (`granolaOAuth.ts`), el cliente de la API (`granolaMcp.ts`), el lector de
  la base local (`granola.ts`) y su superficie IPC (`granolaIpc.ts`), junto con `GranolaImport.tsx`.
- La app deja de nombrar cualquier host de granola.ai en su código alcanzable.
- Se conserva la importación por **CSV/archivo**, que es local y no depende de ningún servicio.

## Capabilities

### New Capabilities

- `meeting-import`: la app puede incorporar reuniones desde archivos del usuario y no desde cuentas ni
  servicios de terceros.

### Modified Capabilities

Ninguna.

## Impact

- `app/src/main/granola.ts`, `granolaIpc.ts`, `granolaMcp.ts`, `granolaOAuth.ts`,
  `app/src/renderer/src/components/GranolaImport.tsx`, referencias en `screens/Settings.tsx`,
  `screens/Onboarding.tsx`, `components/Announcements.tsx` y las claves de idioma que solo usaban esos
  textos (32 tablas).
- Pruebas afectadas: las de importación (`mcpImport`, `granola*`) se retiran con el código; el resto de
  la suite debe quedar en verde.
- **Fuera de alcance por decisión de Hugo**: la lista cerrada de hosts permitidos. Se evaluará más
  adelante, cuando Hark ya esté probado en el equipo.
- Costo: $0.
