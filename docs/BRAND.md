# Brand assets and logo

Stage 30. One authoritative master generates every logo variant.

## Master
- Generator: `tools/make-logos.py` (Python with fontTools). It converts the Inter wordmark to outlines and defines the symbol geometry.
- Data for the build, graphics and social cards: `tools/logo-data.mjs` (generated, do not edit).
- To change the logo, edit `make-logos.py`, run `python3 tools/make-logos.py`, then `BOOTSTRAP=1 node tools/build.mjs && node tools/export-png.cjs && node tools/build.mjs`.
- Site header and footer, graph exports, figures, social cards, favicons and the Organization logo all read from this one source.

## Approved specification
- Lowercase `myspikyprofile`, no final dot. Charcoal for "my" and "profile", orange for "spiky".
- Vertical symbol: six orange nodes, three each side of a thin dashed vertical reference line, at unequal distances, joined by thin lines. Transparent background.
- Symbol-only and icon use a heavier stroke and larger nodes (`ir`, `isw` in the data) so the six nodes stay legible. The dashed line is dropped below icon sizes.

## Colour tokens (production CSS)
- Charcoal `#222625`, warm paper `#F7F5F0`, bright orange on dark `#F18A4D`, white `#FFFFFF`.
- Orange `#D45B2C`. The brief quoted `#D45125`. The production token was kept so the established palette does not change. Decision needed if `#D45125` is wanted.

## Files (`src/assets/img/brand/`)
| File | Use |
| --- | --- |
| `myspikyprofile-logo.svg` / `.png` | Horizontal master, transparent, PNG 3600 px wide |
| `myspikyprofile-logo-white.svg` / `.png` | For dark backgrounds, transparent |
| `myspikyprofile-symbol.svg` / `.png` | Symbol only |
| `myspikyprofile-favicon.svg` | Favicon master (charcoal tile) |
| `myspikyprofile-social-icon-1024.png` | Square icon for Pinterest, LinkedIn, Product Hunt |
| `myspikyprofile-wordmark-*`, `-symbol-light/dark`, `-mark-*` | Legacy names kept so published URLs still work, regenerated from the same master |

Favicons and app icons live in `src/root/` (`favicon.svg`, 16, 32, 48 px PNG, `apple-touch-icon.png` 180 px) and `src/assets/img/logo-mark-192.png` and `-512.png` (manifest and Organization structured data).

## Use
- Minimum display height of the full logo: 24 px. Symbol alone: 16 px.
- Clear space: the height of the "m" on every side.
- Alt text: `My Spiky Profile`. Header and footer logos are decorative inside a link that carries `aria-label="My Spiky Profile, home"`.
- Figures and downloads call `logoGroup()` in `tools/graphics.mjs`, so a new figure uses the identity without extra work.
- Social cards call the same function in `tools/social.mjs`.
- Source attribution (`Source: myspikyprofile.com`) is separate text and does not depend on the logo.
