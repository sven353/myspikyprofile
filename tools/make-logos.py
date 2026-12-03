# Writes the wordmark SVGs with the letters converted to outlines (Inter, weight 750, OFL licence), so the logo
# looks the same everywhere without the font. Developer tool, not used by the Netlify build.
#   pip install fonttools brotli && python3 tools/make-logos.py
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
font = instantiateVariableFont(TTFont(ROOT + "/src/assets/fonts/inter-latin-var.woff2"), {"wght": 750})
gs, cmap, hmtx, upm = font.getGlyphSet(), font.getBestCmap(), font["hmtx"], font["head"].unitsPerEm
TRACK = -0.035 * upm

def word(text, x0, size, baseline):
    s = size / upm; x = 0; paths = []
    for ch in text:
        g = cmap[ord(ch)]; pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x0 + x * s, baseline)))
        paths.append(pen.getCommands()); x += hmtx[g][0] + TRACK
    return " ".join(paths), x * s

def logo(a_col, b_col, size=40, pad=0, bg=None, compact=False):
    base = size * 0.95 + pad
    if compact:  # stacked: myspiky over profile.
        a, wa = word("myspiky", pad, size, base); b, wb = word("profile.", pad, size, base + size * 0.98); w = max(wa, wb)
        W, H = round(w + 2 * pad + 2), round(size * 2.2 + 2 * pad)
        rect = f'<rect width="{W}" height="{H}" fill="{bg}"/>' if bg else ""
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="My Spiky Profile">{rect}<path fill="{a_col}" d="{a}"/><path fill="{b_col}" d="{b}"/></svg>'
    else:
        a, wa = word("myspiky", pad, size, base); b, wb = word("profile.", pad + wa, size, base); w = wa + wb
    W, H = round(w + 2 * pad + 2), round(size * 1.25 + 2 * pad)
    rect = f'<rect width="{W}" height="{H}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="My Spiky Profile">{rect}<path fill="{a_col}" d="{a}"/><path fill="{b_col}" d="{b}"/></svg>'

out = ROOT + "/src/assets/img/brand"; os.makedirs(out, exist_ok=True)
INK, ORANGE, WHITE, BRIGHT = "#222625", "#D45B2C", "#FFFFFF", "#F18A4D"
files = {
    "myspikyprofile-wordmark-light.svg": logo(INK, ORANGE),
    "myspikyprofile-wordmark-dark.svg": logo(WHITE, BRIGHT, pad=16, bg=INK),
    "myspikyprofile-wordmark-compact-light.svg": logo(INK, ORANGE, compact=True),
    "myspikyprofile-wordmark-compact-dark.svg": logo(WHITE, BRIGHT, pad=12, bg=INK, compact=True),
}
for n, s in files.items():
    open(f"{out}/{n}", "w").write(s); print(n, len(s))
