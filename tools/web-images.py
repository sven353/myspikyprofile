"""Writes a 1200 px wide WebP beside each gallery PNG (srcset for the website images). Developer tool, run after tools/export-png.cjs:
   python3 tools/web-images.py"""
import re, sys
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent
slugs = re.findall(r'slug: "([^"]+)"', (root / "tools" / "figures.mjs").read_text())
gallery = re.search(r"LIBRARY = \[(.*?)\]", (root / "tools" / "figures.mjs").read_text()).group(1)
keys = re.findall(r'"([^"]+)"', gallery)
fig = dict(re.findall(r'key: "([^"]+)".*?slug: "([^"]+)"', (root / "tools" / "figures.mjs").read_text()))
for k in keys:
    png = root / "src" / "downloads" / f"{fig[k]}.png"
    im = Image.open(png).convert("RGB"); w = 1200; h = round(im.height * w / im.width)
    im.resize((w, h), Image.LANCZOS).save(root / "src" / "downloads" / f"{fig[k]}-1200.webp", "WEBP", quality=88, method=6)
    print(png.name, "->", w, "x", h)
