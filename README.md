# Hark

Notas de reunión con IA para el equipo: la app escucha el micrófono y el audio del sistema **en tu
máquina**, transcribe en local y escribe el resumen con el modelo que elijas — por defecto, los
modelos de la cuenta corporativa de **OpenRouter**, con una API key distinta por persona.

Ningún bot entra a la llamada y el **audio nunca sale del equipo**. Lo único que viaja es el texto de
la transcripción, hacia la dirección que cada uno configure (y solo si elige un proveedor en la nube;
el modelo local sigue disponible como respaldo).

Es un fork interno de [Yogurt](https://github.com/FrigadeHQ/yogurt) (MIT, Frigade Inc.): la captura de
audio, la transcripción local, la diarización y el editor vienen de allí. Hark aporta identidad propia,
el preset de OpenRouter y su propio canal de instalación.

## Stack

- Electron 44 + React 19 + Vite (ventana) y TypeScript en todo el código de la app.
- Transcripción local con `whisper.cpp` / `transcribe.cpp`; separación de voces con sherpa-onnx.
- Resúmenes con `llama.cpp` (local) o cualquier servidor compatible con la API de OpenAI (OpenRouter).
- Módulos nativos en Rust para la captura de audio en macOS, Windows y Linux.

## Instalar (equipo)

1. Bajar el instalador de la última versión en **Releases** (`Hark-mac-arm64.dmg` o
   `Hark-windows-x64-setup.exe`).
2. **macOS 15 o superior**: al abrir la app por primera vez, Gatekeeper avisa que no puede verificar el
   desarrollador (no está notarizada). Ir a **Ajustes del Sistema → Privacidad y Seguridad → "Abrir
   igualmente"** y autenticar. Se hace una vez por máquina.
3. **Windows 11**: SmartScreen muestra "Windows protegió tu PC" → **Más información → Ejecutar de todas
   formas**. Si la máquina tiene **Smart App Control** encendido, el instalador sin firma se bloquea sin
   opción de continuar: hay que firmar la app o desactivar Smart App Control (decisión aparte).
4. En **Ajustes → Modelos**: elegir **OpenRouter**, pegar la API key personal y seleccionar el modelo
   (la lista se consulta al servidor). La clave se guarda cifrada en el llavero del sistema.

Comprobar Smart App Control en Windows (PowerShell):

```powershell
(Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy' -Name VerifiedAndReputablePolicyState).VerifiedAndReputablePolicyState
# 0 = apagado, 1 = encendido (bloquea apps sin firma), 2 = evaluación
```

## Desarrollar

```bash
pnpm install
pnpm -C app dev          # ventana con datos de prueba
npx tsc -p app           # tipos
npx vitest run           # pruebas (desde app/)
node scripts/hark-contrast.mjs   # contraste AA de los tokens de color (desde app/)
```

Los íconos se generan desde el maestro de diseño:

```bash
cd app && python3 scripts/hark-icons.py build/hark-icono-1024.png
```

## Estado

- Identidad, preset de OpenRouter y paleta de la marca: implementados (`openspec/changes/hark-bootstrap`
  y `openspec/changes/hark-palette-tokens`).
- Builds de macOS/Windows en GitHub Actions: pendientes de correr (ver `openspec/changes/`).
- Pendientes conocidos: versión plana del ícono para 16–22 px y los enlaces de la comunidad (Discord,
  TestFlight) que aún apuntan al proyecto original.

La documentación del proyecto vive en [`openspec/`](openspec/): `openspec list` muestra los cambios
abiertos y `openspec/specs/` lo que el sistema ya garantiza. El trabajo pendiente y las ideas se
siguen en el [Project del repo](https://github.com/users/hpascual/projects/7) (Backlog · En análisis ·
En desarrollo · Desplegado), con una issue por tema.

**Distribución sin firma**: los instaladores no van firmados ni notarizados. macOS 15+ pide "Abrir
igualmente" en Ajustes → Privacidad y Seguridad (el clic derecho ya no sirve desde Sequoia) y Windows
muestra SmartScreen, salvo que Smart App Control esté encendido, que bloquea apps sin firma sin opción de
continuar.

## Créditos de terceros

La app incluye o descarga componentes con sus propias licencias, listadas en
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md): `whisper.cpp`, Silero VAD, TitaNet Large (NVIDIA, CC BY 4.0) para separar voces, `sherpa-onnx` y ONNX Runtime, libopus y WebRTC AEC3.

## Licencia y marcas

El código se distribuye bajo la [licencia MIT](LICENSE) de Frigade Inc., que se conserva intacta.
"Yogurt", su logo y sus íconos son marcas de Frigade y **no** se usan en Hark
(ver [`TRADEMARKS.md`](TRADEMARKS.md)). Los README en otros idiomas son los originales del upstream.
