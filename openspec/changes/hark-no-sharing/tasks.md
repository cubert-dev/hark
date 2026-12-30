# Tasks: hark-no-sharing

## 1. Interruptor y corte en el proceso principal

- [x] 1.1 `SHARING_ENABLED = false` en `app/src/shared/sharing.ts`, con el motivo escrito al lado
- [x] 1.2 `sharingIpc.ts`: `create`/`update` responden `unavailable` antes de la red; `tick` no se programa
- [x] 1.3 Tipos del retorno de `hookSharing` conservados (`stop/live/end/settled`), `tsc` en verde

## 2. Interfaz

- [x] 2.1 `ShareMenu` conserva copiar y exportar y oculta los ítems de enlace (crear, ajustes, copiar enlace)
- [x] 2.2 `Search` no ofrece "Enlaces compartidos"
- [x] 2.3 `App` no renderiza `/shared-links` y `SharedLinks` no abre el diálogo

## 3. Verificación

- [x] 3.1 `npx tsc -p app` en verde con el cambio aplicado
- [x] 3.2 `grep` de `share-api.yogurt.so`: solo la constante en `main/sharing.ts` y dos comentarios; `create`/`update` responden antes de la red — verificado
- [x] 3.3 `npx vitest run` en verde con compartir apagado (pruebas de enlaces dormidas con `skipIf(SHARING_ENABLED)`)
- [ ] 3.4 Manual en una máquina real: el menú de una nota no muestra "Compartir"
