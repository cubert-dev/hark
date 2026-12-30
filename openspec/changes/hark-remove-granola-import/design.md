# Design: hark-remove-granola-import

## Contexto

Cuatro archivos del proceso principal y un componente del renderer implementan la importación:

- `main/granolaOAuth.ts` (122 líneas): OAuth con `mcp-auth.granola.ai`, recurso `mcp.granola.ai/mcp`.
- `main/granolaMcp.ts` (327 líneas): llama a `https://public-api.granola.ai/v1/...` para traer reuniones.
- `main/granola.ts` (215 líneas): detecta la app Granola instalada leyendo nombres y fechas de
  `~/Library/Application Support/Granola` (nunca abre los archivos).
- `main/granolaIpc.ts` (245 líneas): superficie IPC (`granola:*`) y estado del importador.
- `renderer/src/components/GranolaImport.tsx`: la UI, usada desde Ajustes, Onboarding y Announcements.

## Decisiones

### D1 — Se quita la función entera, no se esconde

A diferencia de compartir (que se apagó con un interruptor porque el servidor podría autoalojarse), aquí
no hay escenario en el que Hark quiera hablar con Granola: se borran los archivos y sus referencias. Un
flag dejaría el código y las dependencias de red en el binario.

### D2 — La importación por archivo se conserva

`main/mcp/importMeeting.ts` sigue siendo el camino para traer reuniones desde un archivo del usuario. Es
local y no agrega superficie de red.

### D3 — Claves de idioma

Los textos que solo usaban estos componentes se eliminan de las 32 tablas; las claves compartidas con
otras pantallas se quedan. La prueba `i18n-tables` exige que toda clave usada exista en todas las tablas,
así que el orden es: primero el código, después la limpieza de tablas, y la suite como verificación.

### D4 — Riesgo asumido

Quien ya hubiera importado reuniones desde Granola conserva las reuniones importadas (son datos locales
normales); lo que pierde es la posibilidad de volver a importar.

## Pruebas

- `npx tsc -p app` y `npx vitest run` en verde; se retiran las pruebas exclusivas de la importación de
  Granola.
- `grep -rn 'granola\\.ai\\|granolaOAuth\\|Granola' app/src` sin resultados en código alcanzable.
- Importación por archivo: la prueba existente de `mcpImport` sigue cubriendo el camino conservado.
