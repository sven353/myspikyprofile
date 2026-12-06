# Writes the brand SVGs (approved logo: vertical six-node symbol with dashed reference line + Inter 750 wordmark converted to outlines, OFL licence) and
# tools/logo-data.mjs (geometry and outlined paths reused by the build and the graphics library).
# Developer tool, not used by the Netlify build.   pip install fonttools brotli && python3 tools/make-logos.py
import os, json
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

# Symbol geometry traced from the approved vertical six-node reference (Stage 30). Reference pixels (image 2170 wide) are
# scaled by K to wordmark units (type size 220 units, baseline BASE). Three nodes sit right of the dashed reference line and
# three left, at unequal distances. The master is this script; everything else is generated from tools/logo-data.mjs.
K, BASE_PX, BASE = 0.88, 430, 235
PX = [(398, 187), (205, 257), (376, 317), (240, 378), (392, 438), (215, 515)]  # high to low, alternating right and left
R, SW = 15, 8                 # node radius and connecting-line width in the full logo (thin, as approved)
IR, ISW = 27, 14              # heavier geometry for symbol-only and icon use, where the full-logo weights would vanish
REF_X = (304 - 205) * K + R   # dashed reference line
NODES = [(round((x - 205) * K + R, 1), round(BASE + (y - BASE_PX) * K, 1)) for x, y in PX]
REF = {"x": round(REF_X, 1), "y1": round(BASE + (163 - BASE_PX) * K, 1), "y2": round(BASE + (548 - BASE_PX) * K, 1), "sw": 3.2, "dash": "9 7"}
SW_TOTAL = round(max(x for x, _ in NODES) + R); SH = round(REF["y2"])
def symbol(col, ox=0, oy=0, k=1.0, ref=None, heavy=False):
    r, sw = (IR, ISW) if heavy else (R, SW)
    pts = " ".join(f"{(x*k+ox):.1f},{(y*k+oy):.1f}" for x, y in NODES)
    dots = "".join(f'<circle cx="{x*k+ox:.1f}" cy="{y*k+oy:.1f}" r="{r*k:.1f}"/>' for x, y in NODES)
    line = (f'<line x1="{REF["x"]*k+ox:.1f}" x2="{REF["x"]*k+ox:.1f}" y1="{REF["y1"]*k+oy:.1f}" y2="{REF["y2"]*k+oy:.1f}" stroke="{ref}" stroke-opacity=".75" '
            f'stroke-width="{REF["sw"]*k:.2f}" stroke-dasharray="{REF["dash"]}" fill="none"/>') if ref else ""
    return f'{line}<g fill="{col}" stroke="none"><polyline points="{pts}" fill="none" stroke="{col}" stroke-width="{sw*k:.1f}" stroke-linejoin="round" stroke-linecap="round"/>{dots}</g>'

# Wordmark (single line): 220 px type, baseline 228, starts 470 units from the symbol's left edge.
SZ, X0 = 220, SW_TOTAL + 40
my, wmy = word("my", X0, SZ, BASE); sp, wsp = word("spiky", X0 + wmy, SZ, BASE); pr, wpr = word("profile", X0 + wmy + wsp, SZ, BASE)
WIDTH = X0 + wmy + wsp + wpr
# Compact (two lines): "myspiky" over "profile".
CS = 150; CX = SW_TOTAL + 40; c1, w1 = word("my", CX, CS, 150); c2, w2 = word("spiky", CX + w1, CS, 150); c3, w3 = word("profile", CX, CS, 150 + CS * 0.98)
CWIDTH = CX + max(w1 + w2, w3)

def logo(my_c, sp_c, sy_c, pad=8, bg=None, compact=False, scale=0.2, ref=None):
    if compact:
        W, H = CWIDTH + 2 * pad, SH + 8 + 2 * pad; body = f'<path fill="{my_c}" d="{c1}"/><path fill="{sp_c}" d="{c2}"/><path fill="{my_c}" d="{c3}"/>'
    else:
        W, H = WIDTH + 2 * pad, SH + 8 + 2 * pad; body = f'<path fill="{my_c}" d="{my}"/><path fill="{sp_c}" d="{sp}"/><path fill="{my_c}" d="{pr}"/>'
    rect = f'<rect x="{-pad}" y="{-pad}" width="{W}" height="{H}" fill="{bg}"/>' if bg else ""
    oy = 0 if compact else 4
    w, h = round(W * scale), round(H * scale)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {-pad} {W:.0f} {H:.0f}" width="{w}" height="{h}" role="img" aria-label="My Spiky Profile">'
            f'<title>My Spiky Profile</title>{rect}<g transform="translate(0 {oy})">{symbol(sy_c, ref=ref or my_c)}{body}</g></svg>')

INK, ORANGE, WHITE, BRIGHT = "#222625", "#D45B2C", "#FFFFFF", "#F18A4D"
def favicon(bg=INK, col=BRIGHT, size=64, rounded=14):
    k = 46 / SH; ox = (size - SW_TOTAL * k) / 2 + 0.2; oy = (size - SH * k) / 2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}"><title>My Spiky Profile</title>'
            f'<rect width="{size}" height="{size}" rx="{rounded}" fill="{bg}"/>{symbol(col, ox, oy, k, heavy=True)}</svg>')
out = ROOT + "/src/assets/img/brand"; os.makedirs(out, exist_ok=True)
files = {
    "myspikyprofile-wordmark-light.svg": logo(INK, ORANGE, ORANGE),
    "myspikyprofile-wordmark-dark.svg": logo(WHITE, BRIGHT, BRIGHT, pad=24, bg=INK),
    "myspikyprofile-wordmark-compact-light.svg": logo(INK, ORANGE, ORANGE, compact=True),
    "myspikyprofile-wordmark-compact-dark.svg": logo(WHITE, BRIGHT, BRIGHT, pad=24, bg=INK, compact=True),
    "myspikyprofile-symbol-light.svg": f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 {SW_TOTAL+16} {SH+16}" role="img" aria-label="My Spiky Profile symbol"><title>My Spiky Profile symbol</title>{symbol(ORANGE, ref=INK, heavy=True)}</svg>',
    "myspikyprofile-symbol-dark.svg": f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 {SW_TOTAL+16} {SH+16}" role="img" aria-label="My Spiky Profile symbol"><title>My Spiky Profile symbol</title>{symbol(BRIGHT, ref=WHITE, heavy=True)}</svg>',
    # Canonical master names (Stage 30). Transparent backgrounds; the legacy names above stay as aliases so published URLs keep working.
    "myspikyprofile-logo.svg": logo(INK, ORANGE, ORANGE),
    "myspikyprofile-logo-white.svg": logo(WHITE, BRIGHT, BRIGHT),
    "myspikyprofile-symbol.svg": f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 {SW_TOTAL+16} {SH+16}" role="img" aria-label="My Spiky Profile symbol"><title>My Spiky Profile symbol</title>{symbol(ORANGE, ref=INK, heavy=True)}</svg>',
    "myspikyprofile-favicon.svg": favicon(),
}
for n, s in files.items():
    open(f"{out}/{n}", "w").write(s); print(n, len(s))
open(HERE + "/logo-data.mjs", "w").write("// Generated by tools/make-logos.py. Do not edit.\nexport const LOGO = " + json.dumps(
    {"nodes": NODES, "r": R, "sw": SW, "ir": IR, "isw": ISW, "ref": REF, "symbolW": SW_TOTAL, "symbolH": SH, "width": round(WIDTH, 1), "height": SH + 8,
     "paths": {"my": my, "spiky": sp, "profile": pr}}) + ";\n")
print("wordmark width", round(WIDTH), "height", SH + 8)
