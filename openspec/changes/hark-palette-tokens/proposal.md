# Proposal: hark-palette-tokens

## Why

Hark hereda la paleta violeta de Yogurt. La identidad de la empresa define una paleta propia
(petróleo, mineral, grafito, bruma y verde_acero) y una regla explícita: los colores viven en tokens
centralizados, sin degradados decorativos y con contraste WCAG AA. Aplicarla ahora —antes de instalar
en las seis máquinas— evita que el equipo vea una app con la marca de otro.

## What Changes

- Sustituir los valores de los tokens de tema (`app/src/renderer/src/styles.css`) por la paleta de la
  identidad: claro = mineral/blanco/grafito con acento verde_acero; oscuro = grafito/petróleo con el
  acento aclarado a `#6FA79E` para sostener AA sobre fondo oscuro (documentado).
- Añadir los tokens semánticos que faltan en la app y dejar documentado el mapeo
  (background, surface, surface_alt, border, text_primary, text_secondary, primary, accent, danger).
- Estados funcionales (error, advertencia, éxito) con tonos sobrios y desaturados, declarados como
  tokens aparte: `--danger: #8C4039` en claro, `#E0A0A0` en oscuro.
- Respetar claro/oscuro del sistema (ya existente vía `prefers-color-scheme`), sin introducir colores
  nuevos de marca y sin degradados decorativos en la interfaz.
- Verificación de contraste AA con un script reproducible, no a ojo.

## Capabilities

### New Capabilities

- `design-tokens`: la interfaz toma todos sus colores de un conjunto único de tokens que implementa la
  paleta de la marca en modo claro y oscuro, con contraste AA verificado.

### Modified Capabilities

Ninguna. `app-identity` (nombre, instalación, datos, iconos) queda como está en `hark-bootstrap`.

## Impact

- `app/src/renderer/src/styles.css`: bloques `:root` y `:root:not(.widget)` en claro y oscuro (76
  declaraciones de color).
- `app/build/*` no cambia aquí: los íconos son parte de `hark-bootstrap`.
- **Riesgo visual**: el orbe de grabación y la pantalla de bienvenida usan degradados decorativos
  (`workspace.css` `.orb-material`, `setup.css --ob-stage-bg`). La identidad prohíbe degradados en la
  interfaz, pero apagarlos cambia el aspecto de una pieza central: se decide con capturas comparadas
  antes de tocarlos (task 3.3), no por deducción.
- Costo: $0. Sin dependencias nuevas.
