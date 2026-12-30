# Tasks: hark-palette-tokens

## 1. Tokens

- [x] 1.1 Tema claro: mineral/blanco/grafito/bruma y petróleo como primario en `:root` y `:root:not(.widget)`
- [x] 1.2 Tema oscuro: grafito de fondo, petróleo de superficie, mineral de texto y línea al 12 % (`styles.css`)
- [x] 1.3 Acento: verde_acero `#35665F` en claro y aclarado `#6FA79E` en oscuro (documentado por AA)
- [x] 1.4 Estados funcionales aparte: `--danger` `#8C4039` (claro) / `#E0A0A0` (oscuro) con sus derivados
- [x] 1.5 Barrido: ningún HEX de la paleta suelto en `renderer/src/**/*.{css,tsx,ts}`

## 2. Verificación

- [x] 2.1 `node scripts/hark-contrast.mjs` lee los tokens reales del CSS y reporta 14/14 pares ≥ 4.5:1
- [x] 2.2 `npx tsc -p app` en verde
- [x] 2.3 `npx vitest run` en verde: 455 archivos, 0 fallos (3 fallos previos eran URLs al repo viejo y un timeout bajo carga)
- [ ] 2.4 Capturas de la app en claro y oscuro en una máquina real (Hugo) — **pendiente**: no hay macOS ni Windows en esta máquina

## 3. Decisiones abiertas

- [x] 3.1 Degradados decorativos: **Hugo decidió conservarlos** en el orbe de grabación (`.orb-material`) y en el escenario de bienvenida (`--ob-stage-bg`). Son las dos únicas excepciones a "sin degradados"; el resto de la interfaz se queda plano. Se documenta en `design.md`
- [x] 3.2 Compartir enlaces: hoy sube notas cifradas a `share-api.yogurt.so` (servidor de Frigade). Decidir con Hugo si se deshabilita la función para Hark
