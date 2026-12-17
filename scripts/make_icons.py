"""Genera el favicon y los íconos PWA de "ISO." a partir de los contornos de
Manrope ExtraBold (scripts/icon_glyphs.json, ya convertidos a paths: no depende de fuentes).

Uso:  python scripts/make_icons.py
Requiere: pip install pillow playwright && playwright install chromium
Salida: frontend/public/{favicon.svg,favicon.ico,apple-touch-icon.png,icons/*}
"""
import json
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "frontend" / "public"
G = json.loads((Path(__file__).parent / "icon_glyphs.json").read_text())["g"]

BG, INK, CITRON = "#14113a", "#ece9ff", "#cdf24e"
CAP = 1440            # altura de mayúscula (unidades de fuente)
GAP, DOT_GAP, DOT_D = 90, 100, 235   # espacio entre letras, antes del punto, diámetro del punto


def mark(width_frac: float, size: int = 512) -> str:
    """Wordmark 'ISO.' centrado, ocupando width_frac del ancho del lienzo."""
    x, parts = 0, []
    for i, ch in enumerate("ISO"):
        x0, _, x1, _ = G[ch]["bounds"]
        parts.append((G[ch]["d"], x - x0))          # tx tal que la tinta empieza en x
        x += (x1 - x0) + (GAP if i < 2 else DOT_GAP)
    dot_cx = x + DOT_D / 2
    total = x + DOT_D
    s = size * width_frac / total
    ox, oy = (size - total * s) / 2, size / 2 + CAP * s / 2   # baseline abajo, bloque centrado
    paths = "".join(
        f'<path transform="translate({ox + tx * s:.2f} {oy:.2f}) scale({s:.5f} {-s:.5f})" d="{d}"/>'
        for d, tx in parts
    )
    dot = f'<circle cx="{ox + dot_cx * s:.2f}" cy="{oy - DOT_D / 2 * s:.2f}" r="{DOT_D / 2 * s:.2f}" fill="{CITRON}"/>'
    return f'<g fill="{INK}">{paths}</g>{dot}'


def svg(body: str, bg: str) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{bg}{body}</svg>')


ROUND = f'<rect width="512" height="512" rx="112" fill="{BG}"/>'
FULL = f'<rect width="512" height="512" fill="{BG}"/>'

ANY = svg(mark(0.80), ROUND)            # favicon e ícono "any"
MASKABLE = svg(mark(0.60), FULL)        # zona segura de Android (círculo central del 80 %)
APPLE = svg(mark(0.72), FULL)           # iOS aplica su propia máscara


def render(svg_text: str, px: int, transparent: bool) -> Image.Image:
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": px, "height": px})
        sized = svg_text.replace("<svg ", f'<svg width="{px}" height="{px}" style="display:block" ', 1)
        pg.set_content(f'<body style="margin:0;background:transparent">{sized}</body>')
        pg.wait_for_timeout(150)
        png = pg.screenshot(omit_background=transparent)
        b.close()
    return Image.open(BytesIO(png)).convert("RGBA")


(PUB / "icons").mkdir(parents=True, exist_ok=True)
(PUB / "favicon.svg").write_text(ANY)
(PUB / "icons" / "maskable.svg").write_text(MASKABLE)
render(ANY, 192, True).save(PUB / "icons" / "icon-192.png")
render(ANY, 512, True).save(PUB / "icons" / "icon-512.png")
render(MASKABLE, 512, False).save(PUB / "icons" / "icon-maskable-512.png")
render(APPLE, 180, False).convert("RGB").save(PUB / "apple-touch-icon.png")
render(ANY, 256, True).save(PUB / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("ok")
