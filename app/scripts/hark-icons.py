#!/usr/bin/env python3
"""Genera los recursos de ícono de Hark desde el maestro (1024x1024, PNG con esquinas transparentes).

Uso: python3 scripts/hark-icons.py build/hark-icono-1024.png

Escribe:
  build/icon.png            1024x1024 (Windows y respaldo de electron-builder)
  build/icon.icns           macOS: 16, 32, 32@2x, 128, 128@2x, 256, 256@2x, 512, 512@2x
  build/icon.ico            Windows: 16, 24, 32, 48, 64, 256
  build/icons/NxN.png       Linux hicolor: 16, 24, 32, 48, 64, 128, 256, 512, 1024
  resources/tray.png        22x22 + @2x, máscara monocroma (template de macOS)
  resources/tray-titled.png 23x22 + @2x, la misma máscara con el ancho que macOS pide para el título
  resources/tray-color.png  16/32 px a color (Windows y Linux)

La máscara del tray es una reducción a silueta del propio maestro (no un símbolo nuevo): se queda el
brillo de la cinta y se tira el fondo petróleo. La versión plana oficial para 16–22 px queda pendiente
de diseño; este script no la inventa.
"""
import sys
from pathlib import Path

from PIL import Image

MASTER = Path(sys.argv[1] if len(sys.argv) > 1 else "build/hark-icono-1024.png")
APP = Path(__file__).resolve().parent.parent
BUILD = APP / "build"
RES = APP / "resources"

ICNS_SIZES = [16, 32, 64, 128, 256, 512, 1024]
LINUX_SIZES = [16, 24, 32, 48, 64, 128, 256, 512, 1024]
ICO_SIZES = [16, 24, 32, 48, 64, 256]


def load_master() -> Image.Image:
    im = Image.open(MASTER).convert("RGBA")
    if im.size != (1024, 1024):
        raise SystemExit(f"el maestro debe ser 1024x1024, es {im.size}")
    return im


def silhouette(master: Image.Image, size: int) -> Image.Image:
    """La cinta en negro con alfa, para los íconos de bandeja de macOS (template images).

    El fondo del maestro es petróleo y la cinta es clara o verde: la silueta es todo lo que se aparta
    del color de fondo, con los huecos de adentro rellenos (la cinta se cierra sobre sí misma).
    """
    w = h = size * 4
    big = master.resize((w, h), Image.Resampling.LANCZOS).convert("RGB")
    px = big.load()
    # el color de fondo es el más frecuente del maestro (el petróleo ocupa buena parte del cuadrado)
    bg = big.quantize(colors=8).convert("RGB").getcolors(w * h)
    bg = max((c for c in bg if c), key=lambda c: c[0])[1]
    solid = [[False] * w for _ in range(h)]
    for y in range(h):
        row = solid[y]
        for x in range(w):
            r, g, b = px[x, y]
            if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > 90:
                row[x] = True
    # relleno: desde el borde, lo que no es cinta es "afuera"; lo demás (huecos) se pinta
    outside = [[False] * w for _ in range(h)]
    stack = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    while stack:
        x, y = stack.pop()
        if 0 <= x < w and 0 <= y < h and not solid[y][x] and not outside[y][x]:
            outside[y][x] = True
            stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if solid[y][x] or not outside[y][x]:
                dst[x, y] = (0, 0, 0, 255)
    small = out.resize((size, size), Image.Resampling.LANCZOS)
    # al reducir, el alfa se diluye: se renormaliza para que la silueta se vea a 22 px
    alpha = small.split()[3]
    top = max(alpha.getextrema()[1], 1)
    alpha = alpha.point(lambda v: min(255, round(v * 255 / top)))
    small.putalpha(alpha)
    return small


def main() -> None:
    master = load_master()

    # Windows / genérico
    master.save(BUILD / "icon.png")

    # macOS
    master.save(BUILD / "icon.icns", sizes=[(s, s) for s in ICNS_SIZES] + [(32, 32), (64, 64), (256, 256), (512, 512), (1024, 1024)])

    # Windows .ico
    master.save(BUILD / "icon.ico", sizes=[(s, s) for s in ICO_SIZES])

    # Linux hicolor
    for s in LINUX_SIZES:
        master.resize((s, s), Image.Resampling.LANCZOS).save(BUILD / "icons" / f"{s}x{s}.png")

    # Bandeja: macOS template (monocroma) y color para Windows/Linux
    for name, w, h in (("tray.png", 22, 22), ("tray@2x.png", 44, 44), ("tray-titled.png", 23, 22), ("tray-titled@2x.png", 46, 44)):
        glyph = silhouette(master, max(w, h))
        canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        canvas.alpha_composite(glyph.crop((0, 0, w, h)) if glyph.size == (w, h) else glyph.resize((w, h), Image.Resampling.LANCZOS))
        canvas.save(RES / name)

    for name, s in (("tray-color.png", 16), ("tray-color@2x.png", 32), ("tray-color-dark.png", 16), ("tray-color-dark@2x.png", 32)):
        master.resize((s, s), Image.Resampling.LANCZOS).save(RES / name)

    print("listo:", [p.name for p in sorted(BUILD.glob("icon.*"))])


if __name__ == "__main__":
    main()
