#!/bin/sh
# Compila Hark en esta Mac, sin depender de GitHub Actions.
# Uso:  ./scripts/build-mac-local.sh          compila el .dmg
#       ./scripts/build-mac-local.sh --test   además corre typecheck y la suite completa (lento)
#
# Resultado: app/dist/Hark-mac-arm64.dmg  y  app/dist/mac-arm64/Hark.app
set -e
cd "$(dirname "$0")/.."

say() { printf '\033[1m%s\033[0m\n' "$*"; }
die() { printf '\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

[ "$(uname)" = "Darwin" ] || die "Este script es solo para macOS."
[ "$(uname -m)" = "arm64" ] || die "Los helpers se compilan para arm64 (Apple Silicon)."

# --- herramientas -----------------------------------------------------------
command -v node >/dev/null || die "Falta Node. Instalá Node 24: brew install node@24 (o nvm install 24)."
major=$(node -p 'process.versions.node.split(".")[0]')
[ "$major" -ge 24 ] || die "Node 24 o mayor. Tenés $(node -v)."
command -v corepack >/dev/null || die "Falta corepack (viene con Node)."
corepack enable >/dev/null 2>&1 || true
command -v pnpm >/dev/null || die "Falta pnpm. Probá: corepack prepare pnpm@10.7.0 --activate"
xcrun --find swiftc >/dev/null 2>&1 || die "Falta Xcode Command Line Tools: xcode-select --install"
command -v cmake >/dev/null || die "Falta cmake: brew install cmake"

say "node $(node -v) · pnpm $(pnpm -v) · cmake $(cmake --version | head -1 | awk '{print $3}')"

# --- dependencias y helpers nativos ----------------------------------------
say "Instalando dependencias (pnpm install --frozen-lockfile)…"
pnpm install --frozen-lockfile

say "Compilando helpers (Swift + whisper.cpp con Metal)… la primera vez tarda varios minutos"
pnpm -C app run native

if [ "$1" = "--test" ]; then
  say "Typecheck…"
  pnpm -r typecheck
  say "Suite completa…"
  pnpm -r test
fi

# --- la app y el .dmg -------------------------------------------------------
say "Compilando la app (electron-vite build)…"
pnpm -C app exec electron-vite build

say "Empaquetando el .dmg (sin firma)…"
export CSC_IDENTITY_AUTO_DISCOVERY=false
unset CSC_LINK CSC_KEY_PASSWORD 2>/dev/null || true
cd app
pnpm exec electron-builder --mac --publish never -c.dmg.sign=false

# --- resultado --------------------------------------------------------------
cd ..
dmg=$(ls -1t app/dist/*.dmg 2>/dev/null | head -1)
[ -n "$dmg" ] || die "No se generó ningún .dmg; revisá la salida de electron-builder arriba."

say "Listo:"
echo "  app:  $(pwd)/app/dist/mac-arm64/Hark.app"
echo "  dmg:  $(pwd)/$dmg"
echo "  sha256: $(shasum -a 256 "$dmg" | awk '{print $1}')"
echo
echo "Primer arranque: arrastrá Hark a /Aplicaciones, abrilo y si macOS lo bloquea andá a"
echo "Ajustes del Sistema → Privacidad y Seguridad → «Abrir igualmente»."
