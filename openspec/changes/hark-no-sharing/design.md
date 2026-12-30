# Design: hark-no-sharing

## Contexto

`createSharing` (`app/src/main/sharing.ts`) cifra la nota con `share/src/client` y la sube por
`fetch` a `https://share-api.yogurt.so/v1/shares`. `sharingIpc.ts` expone `sharing:list|get|create|
update|copy|stop|retry` y programa un `setInterval` de 500 ms (`tick`) que reintenta subidas
pendientes.

## Decisiones

### D1 — Un interruptor central, no borrar la función

`SHARING_ENABLED = false` en `app/src/shared/sharing.ts` (usado por proceso principal y renderer). Se
elige frente a borrar el código porque el servidor podría autoalojarse algún día y porque borrar
arrastraría 6 archivos y sus pruebas.

### D2 — Se corta en el proceso principal, no solo en la interfaz

Ocultar el botón no impide una llamada IPC. El corte real es en `sharingIpc.ts`: `create`/`update`
responden `unavailable` antes de tocar la red y el intervalo de `tick` no se programa. Así, aunque una
versión vieja del renderer llame, nada sale de la máquina.

### D3 — Qué se oculta en la interfaz (y qué se conserva)

- `ShareMenu`: **se conserva** el menú con copiar y exportar (copiar resumen, copiar mis notas, copiar
  transcripción, descargar una copia) y se ocultan solo los ítems de enlace. Primero se probó devolver
  `null`, pero eso borraba funciones útiles que no tienen nada que ver con compartir.
- `Search`: la entrada "Enlaces compartidos" no se construye.
- `App`: la ruta `/shared-links` no renderiza la pantalla.
- `SharedLinks`: no abre su diálogo.

## Pruebas

- `npx tsc -p app` en verde (los tipos del retorno de `hookSharing` se conservan: `stop/live/end/settled`).
- `grep -rn "share-api.yogurt.so" app/src` → solo la constante de `sharing.ts`, sin camino alcanzable.
- `npx vitest run` en verde; las pruebas de compartir siguen cubriendo el código dormido.
- Verificación manual pendiente (Mac/PC): el menú de una nota no muestra "Compartir".
