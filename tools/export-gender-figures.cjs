// Gender, adaptation and invisible effort (14 Dec 2026). Developer tool, not used by Netlify. Writes to src/:
//   - one PDF per supplied figure (src/downloads/<figure>.pdf): the supplied SVG unchanged, its caption from the content file and the site address
//   - the four social cards of the guide (src/assets/img/social/gender-masking-and-adaptation*.png), from tools/social.mjs
// The supplied SVG and PNG files themselves are never modified. Run: node tools/export-gender-figures.cjs
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
const ROOT = path.resolve(__dirname, ".."), SRC = ROOT + "/src";
const FONT = "file://" + SRC + "/assets/fonts/inter-latin-var.woff2", FONT2 = "file://" + SRC + "/assets/fonts/inter-latin-ext-var.woff2";
const C = JSON.parse(fs.readFileSync(SRC + "/content/gender-adaptation.json", "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
(async () => {
  const br = await chromium.launch();
  for (const l of ["en-GB", "de", "es", "fr"]) for (const s of (C[l].research.sections || []).filter((x) => x.fig)) {
    const f = s.fig, svg = "data:image/svg+xml;base64," + fs.readFileSync(SRC + "/downloads/" + f.file + ".svg").toString("base64"); // embedded: a blank page cannot load file URLs
    const p = await br.newPage({ viewport: { width: 900, height: 600 } });
    await p.setContent(`<!doctype html><html lang="${l}"><head><meta charset="utf-8"><title>${esc(f.caption)}</title><style>@font-face{font-family:Inter;src:url('${FONT}') format('woff2');font-weight:100 900}@font-face{font-family:Inter;src:url('${FONT2}') format('woff2');font-weight:100 900;unicode-range:U+0100-02AF}html,body{margin:0;background:#F7F5F0}main{width:820px;padding:40px}img{display:block;width:100%;height:auto}p{font-family:Inter,Arial,sans-serif;color:#59615D;margin:14px 0 0;font-size:15px}.u{font-size:12px;margin-top:6px}</style></head><body><main><img src="${svg}" alt=""><p>${esc(f.caption)}</p><p class="u">myspikyprofile.com</p></main></body></html>`);
    await p.evaluate(async () => { await document.fonts.ready; const i = document.querySelector("img"); if (!i.complete) await new Promise((r) => (i.onload = r)); await i.decode(); }); await p.waitForTimeout(200);
    const h = await p.evaluate(() => document.querySelector("main").getBoundingClientRect().height);
    await p.pdf({ path: SRC + "/downloads/" + f.file + ".pdf", width: "900px", height: Math.ceil(h) + "px", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    await p.close(); console.log(f.file + ".pdf");
  }
  const { CARDS } = await import(ROOT + "/tools/social.mjs");
  for (const c of CARDS.filter((x) => /^gender-masking-and-adaptation/.test(x.slug))) {
    const p = await br.newPage({ viewport: { width: 1200, height: 630 } });
    await p.setContent(`<!doctype html><html><head><style>@font-face{font-family:Inter;src:url('${FONT}') format('woff2');font-weight:100 900}@font-face{font-family:Inter;src:url('${FONT2}') format('woff2');font-weight:100 900}html,body{margin:0}svg{display:block;width:1200px;height:630px}</style></head><body>${c.svg()}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: SRC + "/assets/img/social/" + c.slug + ".png", clip: { x: 0, y: 0, width: 1200, height: 630 } }); await p.close(); console.log(c.slug + ".png");
  }
  await br.close();
})();
