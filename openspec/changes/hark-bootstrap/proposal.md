# Proposal: Hark — notas de reunión con audio local y modelos de la empresa

## Why

El equipo (6 personas: 3 Mac, 3 Windows) necesita notas de reunión asistidas por IA, pero con una
restricción dura: **el audio no puede salir de la máquina**. Granola envía el audio a su nube sin
control para el usuario, y sus resúmenes no usan la cuenta corporativa de OpenRouter. Partimos de
**Yogurt** (MIT, Frigade): ya resuelve lo caro — captura de micrófono y audio del sistema sin bot,
transcripción local con whisper.cpp/transcribe.cpp, diarización y resúmenes. Lo que falta es
identidad propia, el proveedor corporativo como preset y un canal de instalación para el equipo.

## What Changes

- **Rebranding de superficie**: app llamada **Hark**, iconos propios, `appId` propio, protocolo
  `hark://`, directorio de datos propio y feed de actualizaciones apuntando al repo del equipo.
  **(BREAKING)** respecto de una instalación previa de Yogurt: Hark no hereda sus datos ni su feed.
- **Proveedor OpenRouter de primera clase** en Ajustes → Modelos: URL fija
  `https://openrouter.ai/api/v1`, campo para la API key de cada empleado, catálogo de modelos
  consultado al servidor, verificación con una pregunta corta antes de activarlo y guardado
  cifrado por el sistema operativo (`safeStorage` → Keychain / DPAPI).
- **Canal de distribución propio**: CI en GitHub Actions que compila macOS (arm64) y Windows (x64)
  y publica un Release con instalables + `latest*.yml`, **sin firma ni notarización**, más una guía
  de instalación para el equipo y una comprobación previa de Smart App Control en Windows.
- **Español sin trabajo extra**: el catálogo `es` ya está completo (1304 claves, 0 faltantes) y el
  idioma sigue la configuración del sistema; no se fuerza.

## Capabilities

### New Capabilities

- `app-identity`: la aplicación se presenta, se instala y guarda sus datos como Hark, sin usar las
  marcas de Frigade y conservando el aviso MIT.
- `company-llm-provider`: la app usa los modelos de la cuenta corporativa de OpenRouter con una
  clave por instalación, guardada de forma cifrada, y mantiene la opción local.
- `desktop-distribution`: el repo produce instalables de macOS y Windows instalables por el equipo
  sin notarización ni Store, con actualizaciones servidas desde el propio repo.

### Modified Capabilities

Ninguna: el repo nace sin specs previas.

## Impact

- **Código**: `app/electron-builder.yml` (appId, productName, publish, protocols), `app/src/main/paths.ts`
  y `updates.ts`, `app/src/main/notesAi/*`, `app/src/renderer/src/components/NotesAiSettings.tsx`,
  iconos en `app/build/` y `app/resources/`, textos con marca en `app/src/shared/locales/es.json` y
  `en.json`, `README.md`, `LICENSE`, `TRADEMARKS.md`, `.github/workflows/release.yml` y `preview.yml`.
- **Decisión de alcance**: 842 archivos mencionan `yogurt` (tests, helpers, nombres de paquete). El
  rebranding es **de superficie**: no se renombran identificadores internos ni rutas de módulos, para
  no romper la suite de pruebas que heredamos ni el seguimiento de upstream.
- **Costo**: $0. Runners macOS/Windows son gratuitos en repo público; en privado consumen minutos con
  multiplicador ×10 (macOS) sobre los 2.000 min/mes del plan gratuito.
- **Riesgo asumido**: el proyecto upstream es muy activo (release semanal). Hark mantiene un remoto
  `upstream` para traer arreglos, pero no persigue paridad automática.
