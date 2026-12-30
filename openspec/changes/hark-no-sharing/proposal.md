# Proposal: hark-no-sharing

## Why

La función "Compartir enlace" cifra la nota en el equipo y la **sube a `share-api.yogurt.so`**, el
servidor de Frigade. Hark promete que lo único que sale de la máquina es el texto hacia el proveedor de
modelos que cada uno configure; un enlace compartido rompe esa promesa por una vía que nadie pidió.
Hugo decidió apagarla.

## What Changes

- Compartir enlaces queda **deshabilitado**: no se ofrece el botón, no aparece "Enlaces compartidos" en
  la búsqueda ni en la navegación, y el proceso principal responde que la función no está disponible
  sin abrir ninguna conexión.
- La subida (`share-api.yogurt.so`) deja de ser alcanzable: `create`/`update` no salen y el
  reintento periódico (`tick`) no se programa.
- El código de compartir se conserva (sin borrar) por si algún día se autoaloja un servidor propio.

## Capabilities

### New Capabilities

- `share-links`: la app no comparte enlaces a servidores de terceros, y ninguna ruta de la interfaz
  ofrece hacerlo.

### Modified Capabilities

Ninguna.

## Impact

- `app/src/shared/sharing.ts` (`SHARING_ENABLED = false`), `app/src/main/sharingIpc.ts`,
  `ShareMenu.tsx`, `SharedLinks.tsx`, `Search.tsx`, `App.tsx`.
- Riesgo: quien ya tuviera enlaces creados con Yogurt no los verá en Hark (los datos no se migran).
- Costo: $0.
