# Design: hark-palette-tokens

## Contexto

La app ya concentra sus colores en variables CSS (`app/src/renderer/src/styles.css`) y las expone a
Tailwind vía `@theme inline`. Hay dos capas: `:root` (recorder, dictado, píldora) y
`:root:not(.widget)` (la ventana principal). Cada una tiene su bloque claro y su bloque oscuro
(`prefers-color-scheme: dark`). No hay HEX de marca sueltos en componentes: el barrido lo confirmó
(`grep` de `#6F00FF`, `#B780FF`, etc. en `renderer/src/**/*.{css,tsx,ts}` → 0 resultados).

## Decisiones

### D1 — Se reemplazan valores, no nombres de token

Se mantienen los nombres existentes (`--bg`, `--card`, `--ink`, `--muted`, `--line`, `--accent`,
`--primary`, `--danger`, `--control*`, `--selected`, `--chrome`, `--float`…) y solo cambian los
valores. Razón: hay cientos de usos en componentes; renombrar tokens obliga a tocar cada archivo sin
ganar nada. 76 declaraciones cambiadas.

Alternativa descartada: adoptar los nombres de la identidad como tokens nuevos (`--petroleo`,
`--verde-acero`) y reescribir los componentes → diff enorme y riesgo visual sin beneficio.

### D2 — Mapeo identidad → tokens

Claro (`:root` y `:root:not(.widget)`):
- `--bg` mineral `#F2F4F2`; `--card`/`--float` blanco `#FFFFFF`
- `--chrome` = bruma al 35 % sobre mineral → `#E5EAE9` (calculado, no inventado)
- `--ink`/`--heading` grafito `#1A2326`; `--muted` = grafito al 65 % → `#666C6D` (4.83:1 sobre el fondo)
- `--line` bruma `#CDD8D8`
- `--primary` petróleo `#122B31`, `--primary-ink` mineral `#F2F4F2` (13.42:1)
- `--accent`/`--focus`/`--status-live` verde_acero `#35665F` (5.91:1 sobre el fondo, 6.53:1 sobre blanco)

Oscuro:
- `--bg` grafito `#1A2326`; `--card`/superficie petróleo `#122B31`; `--float` `#18272C`
- `--ink` mineral; `--muted` bruma `#CDD8D8` (10.98:1)
- `--line` mineral al 12 % (`color-mix`), como pide la identidad
- `--accent` **#6FA79E** ← verde_acero aclarado: el `#35665F` puro da 2.45:1 sobre grafito y no pasa AA.

### D3 — Estados funcionales aparte

La identidad prohíbe introducir colores de marca para estados y pide tonos sobrios desaturados:
`--danger` `#8C4039` en claro (6.53:1) y `#E0A0A0` en oscuro (7.4:1), con sus derivados
(`--danger-soft`, `--danger-control-ink`) ajustados al mismo tono. Se documentan como tokens
funcionales, no de marca.

### D4 — Degradados decorativos: se conservan en dos piezas (decisión de Hugo)

La identidad dice "sin degradados en la interfaz", pero hay dos piezas con degradados decorativos: el
orbe de grabación (`.orb-material` en `workspace.css`) y el escenario de bienvenida (`--ob-stage-bg`
en `setup.css`). Hugo decidió **conservarlos**: son la firma visual de la app y pierden su volumen sin
ellos. Quedan como las dos únicas excepciones explícitas; el resto de la interfaz permanece plano y los
degradados funcionales (máscaras, fades de borde, sliders) no cuentan como decoración. La regla queda
así: **ningún degradado nuevo fuera de esas dos piezas**.

## Pruebas

- `node scripts/hark-contrast.mjs` (nuevo): calcula los pares texto/fondo desde los tokens reales del
  CSS, imprime la tabla y sale con código 1 si alguno baja de 4.5:1. Es la prueba del requisito de AA.
- `npx tsc -p app` y `npx vitest run` en verde (la suite heredada cubre las pantallas).
- Barrido de HEX de marca sueltos (`grep`) como prueba del requisito de tokens.
- Verificación visual: capturas de la app en claro y oscuro en una Mac/PC real — pendiente hasta que
  Hugo la instale (no hay Mac ni Windows en esta máquina).
