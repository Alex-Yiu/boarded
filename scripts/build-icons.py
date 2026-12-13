"""Builds the favicon and app icons ("B." on ink, with ticket-stub notches).
Run: python3 scripts/build-icons.py  (needs fonttools + cairosvg)."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
import cairosvg, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUB = ROOT / 'public'
font = TTFont(ROOT / 'node_modules/@fontsource/big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff')
gs = font.getGlyphSet(); pen = SVGPathPen(gs); gs[font.getBestCmap()[ord('B')]].draw(pen)
B_PATH = pen.getCommands()
INK, CREAM, RED, BG = '#16181d', '#fbf6ea', '#e5432f', '#f3f0e9'

def mark(scale=.19):
    bw, dot, gap = 802 * scale, 27 * scale / .19, 16 * scale / .19
    x0 = (512 - (bw + gap + dot * 2)) / 2; base = 256 + 1600 * scale / 2
    return (f'<path transform="translate({x0 - 80 * scale:.1f} {base:.1f}) scale({scale} {-scale})" d="{B_PATH}" fill="{CREAM}"/>'
            f'<circle cx="{x0 + bw + gap + dot:.1f}" cy="{base - dot:.1f}" r="{dot:.1f}" fill="{RED}"/>')

def ticket(r=112, n=30):  # rounded square with a semicircle bitten out of each side, like a stub's tear notches
    return (f'<path fill="{INK}" d="M{r},0H{512-r}A{r},{r} 0 0 1 512,{r}V{256-n}A{n},{n} 0 0 0 512,{256+n}V{512-r}'
            f'A{r},{r} 0 0 1 {512-r},512H{r}A{r},{r} 0 0 1 0,{512-r}V{256+n}A{n},{n} 0 0 0 0,{256-n}V{r}A{r},{r} 0 0 1 {r},0Z"/>')

def svg(body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{body}</svg>'

favicon = svg(ticket() + mark())
# Home-screen icons are full squares (the phone rounds the corners); notches are drawn in the page colour.
app = svg(f'<rect width="512" height="512" fill="{INK}"/><circle cx="0" cy="256" r="34" fill="{BG}"/><circle cx="512" cy="256" r="34" fill="{BG}"/>' + mark())
maskable = svg(f'<rect width="512" height="512" fill="{INK}"/>' + mark(.16))  # Android crops the edges, so no notches

(PUB / 'favicon.svg').write_text(favicon)
(PUB / 'icon.svg').write_text(favicon)
for name, src, size in [('icon-192.png', app, 192), ('icon-512.png', app, 512), ('icon-maskable-512.png', maskable, 512), ('apple-touch-icon.png', app, 180)]:
    cairosvg.svg2png(bytestring=src.encode(), write_to=str(PUB / name), output_width=size, output_height=size)
print('icons written')
