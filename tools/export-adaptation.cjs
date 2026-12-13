// Renders the gender and adaptation diagrams (one comparison and one three-layer diagram per language) to high-resolution PNG in
// src/downloads from the SVGs the build writes to public/downloads. Developer tool, not used by Netlify. Run after a build:
//   node tools/build.mjs && node tools/export-adaptation.cjs
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
const ROOT = path.resolve(__dirname, ".."), PUB = ROOT + "/public", SRC = ROOT + "/src";
const FONT = "file://" + SRC + "/assets/fonts/inter-latin-var.woff2", FONT2 = "file://" + SRC + "/assets/fonts/inter-latin-ext-var.woff2";
(async () => {
  const br = await chromium.launch();
  for (const f of fs.readdirSync(PUB + "/downloads").filter((x) => /^(hidden-effort-adaptation-comparison|adaptation-three-layers)-(en|de|es|fr)\.svg$/.test(x))) {
    const svg = fs.readFileSync(PUB + "/downloads/" + f, "utf8").replace(/^<\?xml[^>]*>\s*/, ""), m = svg.match(/viewBox="0 0 (\d+) (\d+)"/), w = +m[1], h = +m[2];
    const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.setContent(`<!doctype html><html><head><style>@font-face{font-family:Inter;src:url('${FONT}') format('woff2');font-weight:100 900}@font-face{font-family:Inter;src:url('${FONT2}') format('woff2');font-weight:100 900;unicode-range:U+0100-02AF}html,body{margin:0}svg{display:block;width:${w}px;height:${h}px}</style></head><body>${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: SRC + "/downloads/" + f.replace(".svg", ".png"), clip: { x: 0, y: 0, width: w, height: h } }); await p.close(); console.log(f.replace(".svg", ".png"));
  }
  // Social cards, 1200 x 630, one per language (tools/social.mjs), so the other cards are not re-rendered.
  const { CARDS } = await import(ROOT + "/tools/social.mjs");
  for (const c of CARDS.filter((x) => /^gender-masking-and-adaptation/.test(x.slug))) {
    const p = await br.newPage({ viewport: { width: 1200, height: 630 } });
    await p.setContent(`<!doctype html><html><head><style>@font-face{font-family:Inter;src:url('${FONT}') format('woff2');font-weight:100 900}@font-face{font-family:Inter;src:url('${FONT2}') format('woff2');font-weight:100 900}html,body{margin:0}svg{display:block;width:1200px;height:630px}</style></head><body>${c.svg()}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: SRC + "/assets/img/social/" + c.slug + ".png", clip: { x: 0, y: 0, width: 1200, height: 630 } }); await p.close(); console.log(c.slug + ".png");
  }
  await br.close();
})();
