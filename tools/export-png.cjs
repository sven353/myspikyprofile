// Renders the PNG assets with a headless browser: download PNGs (2x) from the built SVGs, favicons, logo PNGs and
// the social sharing image. Developer tool, not used by the Netlify build. Run after a build:
//   BOOTSTRAP=1 node tools/build.mjs && node tools/export-png.cjs && node tools/build.mjs
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
const ROOT = path.resolve(__dirname, ".."), PUB = ROOT + "/public", SRC = ROOT + "/src";
const FONT = "file://" + SRC + "/assets/fonts/inter-latin-var.woff2";
const css = `@font-face{font-family:Inter;src:url('${FONT}') format('woff2');font-weight:100 900}html,body{margin:0;padding:0;background:transparent}`;
(async () => {
  const { markSVG, spikyGraph, logoGroup, C } = await import(ROOT + "/tools/graphics.mjs");
  const br = await chromium.launch();
  async function render(svgOrHtml, w, h, out, scale = 1, transparent = false) {
    const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    const html = svgOrHtml.startsWith("<!doctype") ? svgOrHtml : `<!doctype html><html><head><style>${css} svg{display:block;width:${w}px;height:${h}px}</style></head><body>${svgOrHtml}</body></html>`;
    fs.writeFileSync("/tmp/_render.html", html); await p.goto("file:///tmp/_render.html"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: out, omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: h } }); await p.close(); console.log(out);
  }
  fs.mkdirSync(SRC + "/downloads", { recursive: true }); fs.mkdirSync(SRC + "/assets/img/brand", { recursive: true });
  for (const f of fs.readdirSync(PUB + "/downloads").filter((x) => x.endsWith(".svg"))) {
    const svg = fs.readFileSync(PUB + "/downloads/" + f, "utf8"), m = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    await render(svg, +m[1], +m[2], SRC + "/downloads/" + f.replace(".svg", ".png"), 2);
  }
  { // Stage 9: portrait copies (1080 x 1350) of the signature graphics for social distribution. The standalone SVG is centred on its own background.
    const { FIGURES, GALLERY } = await import(ROOT + "/tools/figures.mjs");
    for (const k of GALLERY) {
      const f = FIGURES.find((x) => x.key === k); if (!f || !f.portrait) continue;
      const svg = fs.readFileSync(PUB + "/downloads/" + f.slug + ".svg", "utf8"), bg = (svg.match(/<rect width="\d+" height="\d+" fill="(#[0-9A-Fa-f]+)"/) || [])[1] || "#F7F5F0";
      const html = `<!doctype html><html><head><style>${css} body{width:1080px;height:1350px;background:${bg};display:flex;align-items:center} svg{width:1080px;height:auto;display:block}</style></head><body>${svg}</body></html>`;
      await render(html, 1080, 1350, SRC + "/downloads/" + f.slug + "-portrait.png", 1);
    }
  }
  { // PDF of the blank worksheet (template resource)
    const svg = fs.readFileSync(PUB + "/downloads/spiky-profile-template-blank-worksheet.svg", "utf8"), p = await br.newPage();
    fs.writeFileSync("/tmp/_pdf.html", `<!doctype html><html><head><style>${css} @page{size:1200px 900px;margin:0} svg{display:block;width:1200px;height:900px}</style></head><body>${svg}</body></html>`);
    await p.goto("file:///tmp/_pdf.html"); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: SRC + "/downloads/spiky-profile-template-blank-worksheet.pdf", width: "1200px", height: "900px", printBackground: true }); await p.close();
  }
  const dark = markSVG({ bg: C.ink, line: C.bright, size: 64, rounded: 14 }), light = markSVG({ bg: C.paper, line: C.orange, size: 64, rounded: 14 });
  fs.writeFileSync(SRC + "/assets/img/brand/myspikyprofile-mark-dark.svg", dark); fs.writeFileSync(SRC + "/assets/img/brand/myspikyprofile-mark-light.svg", light);
  const BR = SRC + "/assets/img/brand", fav = fs.readFileSync(BR + "/myspikyprofile-favicon.svg", "utf8"); // authoritative favicon master (tools/make-logos.py)
  fs.writeFileSync(SRC + "/root/favicon.svg", fav);
  for (const n of [16, 32, 48]) await render(fav, n, n, `${SRC}/root/favicon-${n}.png`, 1, true);
  await render(markSVG({ bg: C.ink, line: C.bright, size: 64, rounded: 0 }), 180, 180, SRC + "/root/apple-touch-icon.png");
  await render(fav, 192, 192, SRC + "/assets/img/logo-mark-192.png", 1, true);
  await render(fav, 512, 512, SRC + "/assets/img/logo-mark-512.png", 1, true);
  await render(markSVG({ bg: C.ink, line: C.bright, size: 64, rounded: 0 }), 1024, 1024, BR + "/myspikyprofile-social-icon-1024.png"); // square profile icon for Pinterest, LinkedIn, Product Hunt
  for (const n of ["wordmark-light", "wordmark-dark", "wordmark-compact-light", "wordmark-compact-dark", "symbol-light", "symbol-dark", "logo", "logo-white", "symbol"]) {
    const svg = fs.readFileSync(`${BR}/myspikyprofile-${n}.svg`, "utf8"), v = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/);
    const sym = n.startsWith("symbol"), master = n === "logo" || n === "logo-white";
    const w = sym ? 440 : master ? 1800 : Math.round(+v[3] * 0.2), h = Math.round(w * (+v[4]) / (+v[3]));
    await render(svg, w, h, `${BR}/myspikyprofile-${n}.png`, sym ? 2 : master ? 2 : 6, !n.endsWith("dark") || sym);
  }
  const graph = spikyGraph({ compact: true }).replace(/fill="#62645F"/g, 'fill="#C9CBC7"').replace(/stroke="#D8D5CF"/g, 'stroke="rgba(255,255,255,.16)"').replace(/stroke="#F7F5F0"/g, `stroke="${C.ink}"`).replace(/fill="#F7F5F0"/g, `fill="${C.ink}"`).replace(/#D45B2C/g, C.bright).replace(/#858884/g, "#A7ABA8");
  const lg = logoGroup({ my: "#FFFFFF", accent: C.bright, h: 44 });
  const og = `<!doctype html><html><head><style>${css}
body{width:1200px;height:630px;background:${C.ink};font-family:Inter;color:#fff;position:relative;overflow:hidden}
.wm{position:absolute;left:72px;top:60px}
h1{position:absolute;left:72px;top:170px;margin:0;font-size:62px;line-height:1.04;letter-spacing:-2.4px;width:560px;font-weight:720}
h1 span{color:${C.bright};display:block}
.g{position:absolute;right:56px;top:150px;width:520px}
.f{position:absolute;left:72px;bottom:52px;font-size:20px;color:#C9CBC7}
.f2{position:absolute;right:72px;bottom:52px;font-size:16px;color:#C9CBC7}
</style></head><body><div class="wm"><svg viewBox="0 0 ${Math.round(lg.w)} 44" width="${Math.round(lg.w)}" height="44">${lg.g}</svg></div><h1>Understand your mind. <span>Discover how to work with it.</span></h1>
<div class="g">${graph}</div><div class="f">Personal discovery. Not a diagnostic assessment.</div><div class="f2">Illustrative graph</div></body></html>`;
  await render(og, 1200, 630, SRC + "/assets/img/og-image.png");
  { // Stage 7: social cards, 1200 x 630 (tools/social.mjs)
    const { CARDS } = await import(ROOT + "/tools/social.mjs"); fs.mkdirSync(SRC + "/assets/img/social", { recursive: true });
    for (const c of CARDS) await render(c.svg(), 1200, 630, `${SRC}/assets/img/social/${c.slug}.png`);
  }
  await br.close();
})();
