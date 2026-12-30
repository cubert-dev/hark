# Design: hark-bootstrap

## Contexto

Base: **Yogurt v0.3.128** (MIT, Frigade), Electron 44 + React 19 + Vite, con módulos nativos en Rust/C++
para captura de audio (macOS) y whisper-server/parakeet-server (Windows/Linux). Pruebas: `vitest` en
`app/test` (unos 200 archivos) y `playwright` para e2e. Release upstream se arma en GitHub Actions con
`macos-26` + runners de Windows/Linux, firma Windows con Azure Artifact Signing y publica en
`FrigadeHQ/yogurt`.

Se importó a un **repo nuevo** (`origin` = repo propio) en vez de un GitHub fork, para poder elegir la
visibilidad y no heredar issues/forks de terceros; se conserva `upstream` = FrigadeHQ/yogurt para traer
arreglos.

## Decisiones

### D1 — Rebranding de superficie, no renombrado total

Se renombra lo que ve el usuario y lo que identifica la instalación; **no** se renombran identificadores
internos.

Se toca: `appId` y `productName` en `app/electron-builder.yml`, `copyright`, `publish.owner/repo`,
`protocols` (`hark`), nombres de artefactos, iconos (`app/build/`, `app/resources/app-icons/`, tray),
cadenas con "Yogurt" en `locales/en.json` y `es.json`, `README.md`, créditos de la app, y la carpeta de
datos por usuario.

No se toca: paquetes `@yogurt/*`, binarios helper (`yogurt-mac`, `yogurt-recorder`), variables de entorno
(`YOGURT_*`), rutas de módulos y los ~200 archivos de `app/test`. Razón: 842 archivos mencionan `yogurt` y
la suite heredada es nuestra red de seguridad; renombrar identificadores multiplica el diff y el riesgo de
romper upstream sync. Costo aceptado: si una persona abre un log de desarrollo puede ver nombres internos
`yogurt`; se verifica que **ninguna cadena visible en UI** quede con la marca ajena.

Alternativa descartada: renombrado total con script `sed` masivo → diff de 842 archivos, tests rojos y
conflictos permanentes con upstream.

### D2 — OpenRouter se implementa como preset del proveedor `server` existente

Yogurt ya tiene el tipo `server` en `shared/notesAi.ts`: URL normalizada (`serverAddress`), listado de
modelos contra el servidor (`notesAi.models`) y pregunta de verificación antes de guardar
(`TEST_PROMPT = 'Reply with only the word OK.'`). Sobre eso se agrega un preset "OpenRouter" que:

- fija `https://openrouter.ai/api/v1` (el usuario no escribe URL),
- muestra un solo campo: la API key,
- lista los modelos reales vía `GET /api/v1/models` (491 hoy, catálogo público),
- guarda `kind: 'server'` con `url` y `model` — **el mismo modelo de datos**, así el router de notas
  (`main/notesAi/router.ts`) no cambia y el respaldo local sigue funcionando.

Alternativa descartada: `kind: 'openrouter'` nuevo → duplica el router, `detect.ts`, las pruebas y el
camino de error, para ganar solo una etiqueta.

### D3 — La clave queda cifrada; se elimina el respaldo en base64 claro en Mac/Windows

Hoy `main/index.ts` sella con `safeStorage` (`k:` + base64) y cae a `b:` + base64 **en claro** cuando el
keychain no está disponible. En Mac y Windows el keychain siempre está, así que el cambio es: si
`safeStorage.isEncryptionAvailable()` es falso en esas plataformas, la app **rechaza guardar** la clave con
un mensaje claro en vez de degradar a texto plano. Linux (fuera de alcance de este cambio) mantiene el
comportamiento actual.

### D4 — Iconografía propia

Set requerido: `icon.icns` (Mac), `icon.ico` (Windows), PNGs de 16 a 1024, y las variantes de tray
(`tray.png`, `tray@2x.png`, `tray-titled.png`, `tray-titled@2x.png`) en versión monocroma. Logo: un
"s" estilizada no; se diseña sobre la idea de **escuchar** (oído/onda) y se genera en SVG, exportando
todos los tamaños desde el mismo vector para que Mac y Windows coincidan.

### D5 — Distribución sin firma, con CI en el repo

- Builds en GitHub Actions: `macos-26` (arm64) y `windows-latest` (x64). Se elimina el paso de firma con
  Azure y se apunta `publish` al repo propio.
- **Recomendación: repo público.** Los runners macOS/Windows son gratis en repos públicos; en privado,
  macOS consume minutos con multiplicador ×10 y un build de este tamaño (Rust + Electron + módulos
  nativos) puede comerse la cuota mensual en pocas corridas. El código ya es público upstream y no
  contiene secretos: cada clave de OpenRouter vive solo en la instalación de cada empleado.
- Instalación: macOS 15+ exige **Ajustes → Privacidad y Seguridad → "Abrir igualmente"** (el clic derecho
  ya no sirve desde Sequoia); arm64 necesita al menos firma ad-hoc, que `electron-builder` aplica sola.
  Windows: SmartScreen → "Más información → Ejecutar de todas formas", salvo Smart App Control encendido
  (`VerifiedAndReputablePolicyState = 1`), que bloquea sin bypass.
- Auto-actualización: el feed (`latest-mac.yml`, `latest.yml`) queda en nuestro repo. En macOS sin firma
  Squirrel puede rechazar la actualización; por eso la app muestra el aviso con enlace al Release cuando
  no puede aplicarla (verificado en la prueba de instalación, no asumido).

## Implementación (forma)

1. `app/electron-builder.yml`: `appId: so.hark.app`, `productName: Hark`, `publish.owner: <equipo>`,
   `protocols: [{ name: Hark, schemes: [hark] }]`, nombres de artefacto `Hark-*`.
2. Rutas de datos: punto único en `app/src/main/paths.ts`; el nombre del directorio se deriva de la app,
   se comprueba en las dos plataformas que sea `Hark`.
3. `app/src/shared/notesAi.ts` + `NotesAiSettings.tsx`: preset OpenRouter (URL fija, campo único de key,
   texto de privacidad con la dirección de destino).
4. `app/src/main/index.ts` (`sealSecret`): exigir `k:` en darwin/win32.
5. Iconos y créditos; `README.md` reescrito para Hark (qué es, stack, cómo construir, estado, enlace a
   `openspec/`), `LICENSE` intacto + nota de fork.
6. CI: adaptar `release.yml` (quitar firma, `publish` propio, runners) y un workflow de build manual para
   probar sin publicar.

## Riesgos

- **Sin Mac ni Windows en esta máquina**: el build real solo se puede verificar en CI; la prueba de
  instalación la hacen Hugo y el equipo. Se documenta como verificación pendiente, no como hecha.
- **Upstream se mueve rápido**: si `main` de Yogurt cambia `notesAi`, el rebranding puede conflictear.
  Mitigación: cambios quirúrgicos por archivo y no tocar tests.
- **Auto-update sin firma en macOS**: comportamiento a verificar empíricamente en la primera instalación.

## Pruebas

- `pnpm -C app test` (vitest) en verde: la suite heredada es la regresión principal.
- Pruebas nuevas: (a) preset OpenRouter produce `kind: 'server'` con la URL canónica y no acepta URL
  arbitraria en ese preset; (b) `sealSecret` falla en darwin/win32 sin keychain; (c) verificación de
  marca: ninguna clave de `es.json`/`en.json` visible contiene "Yogurt" salvo el crédito.
- `pnpm -C app typecheck`.
- CI: build macOS + Windows en verde y Release con los cuatro archivos esperados.
- Manual (Hugo): instalar en una Mac y una PC, conectar la key de OpenRouter de cada persona, grabar una
  reunión de prueba en español y verificar resumen + que no hay tráfico a Frigade.
