// Gender, masking and adaptation (owner build contract, 13 December 2026). One module for the homepage section, the canonical guide in
// four languages, the two diagrams (inline and downloadable SVG), the Knowledge Hub feature and the contextual link on the perspective pages.
// Copy: src/content/gender-adaptation.json (exact approved wording, never edited here). No tracking, no stored state, no scientific claims.
import fs from "node:fs";

export const LANGS = ["en-GB", "de", "es", "fr"];
const SHORT = { "en-GB": "en", de: "de", es: "es", fr: "fr" };
export const SLUG = "gender-masking-and-adaptation";
export const route = (l) => (l === "en-GB" ? "" : `/${SHORT[l]}`) + `/guides/${SLUG}/`;
// Existing localized conventions reused from neurodisruptors.com (skip link, language switch, download labels, FAQ heading, framework URLs).
const UI = {
  "en-GB": { skip: "Skip to content", lang: "EN: read in English", faq: "Frequently asked questions", png: "Download PNG", svg: "Download SVG", framework: "https://neurodisruptors.com/framework/", locale: "en_GB", date: "13 December 2026" },
  de: { skip: "Zum Inhalt springen", lang: "DE: auf Deutsch lesen", faq: "Fragen und Antworten", png: "PNG herunterladen", svg: "SVG herunterladen", framework: "https://neurodisruptors.com/de/framework/", locale: "de_DE", date: "13. Dezember 2026" },
  es: { skip: "Saltar al contenido", lang: "ES: leer en español", faq: "Preguntas frecuentes", png: "Descargar PNG", svg: "Descargar SVG", framework: "https://neurodisruptors.com/es/framework/", locale: "es_ES", date: "13 de diciembre de 2026" },
  fr: { skip: "Aller au contenu", lang: "FR : lire en français", faq: "Questions fréquentes", png: "Télécharger le PNG", svg: "Télécharger le SVG", framework: "https://neurodisruptors.com/fr/framework/", locale: "fr_FR", date: "13 décembre 2026" },
};
export const PUBLISHED = "2026-12-13";

export function createAdaptation({ esc, SRC, SITE, CFG, wordmark, extIcon }) {
  const C = JSON.parse(fs.readFileSync(`${SRC}/content/gender-adaptation.json`, "utf8"));
  const T = (l) => C[l];

  // ---------- comparison diagram: Person A and Person B, equal visible performance, different effort, energy and adaptation ----------
  // Illustrative lengths only, never labelled with numbers. Same colours for both people (no gender coding).
  const LEN = { a: [0.8, 0.3, 0.82, 0.24], b: [0.8, 0.86, 0.26, 0.84] };
  const personSvg = (l, who, { standalone = false } = {}) => {
    const L = T(l).cmp.labels, name = who === "a" ? L[0] : L[1], W = 300, x0 = 4, bw = W - 8, rows = L.slice(2);
    const font = standalone ? ' font-family="Inter, Helvetica Neue, Arial, sans-serif"' : "";
    let y = 32, g = `<text class="ac-name" x="${x0}" y="${y}" font-size="22" font-weight="700" fill="#222625"${font}>${esc(name)}</text>`;
    y += 22;
    rows.forEach((r, i) => {
      y += 22;
      g += `<text class="ac-l" x="${x0}" y="${y}" font-size="19" fill="#222625"${font}>${esc(r)}</text>`;
      y += 10;
      g += `<rect x="${x0}" y="${y}" width="${bw}" height="16" rx="2" fill="#E6E2D9"/><rect x="${x0}" y="${y}" width="${Math.round(bw * LEN[who][i])}" height="16" rx="2" fill="${i === 0 ? "#B04A21" : "#222625"}"/>`;
      y += 30;
    });
    return { svg: g, h: y + 6, w: W };
  };
  const compareInline = (l) => {
    const t = T(l).cmp, parts = ["a", "b"].map((w) => personSvg(l, w));
    return `<figure class="ac-fig" id="adapt-compare">
<div class="ac-grid" role="img" aria-label="${esc(t.alt)}">${parts.map((p) => `<svg class="ac-svg" viewBox="0 0 ${p.w} ${p.h}" aria-hidden="true" focusable="false">${p.svg}</svg>`).join("")}</div>
<figcaption class="ac-cap">${esc(t.caption)}</figcaption>
</figure>`;
  };
  const compareStandalone = (l) => {
    const t = T(l).cmp, a = personSvg(l, "a", { standalone: true }), b = personSvg(l, "b", { standalone: true }), W = 760, H = Math.max(a.h, b.h) + 70;
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}" role="img" aria-labelledby="t">
<title id="t">${esc(t.alt)}</title>
<rect width="${W}" height="${H}" fill="#F7F5F0"/>
<g transform="translate(40 10)">${a.svg}</g><g transform="translate(410 10)">${b.svg}</g>
<text x="40" y="${H - 34}" font-size="13" fill="#59615D" font-family="Inter, Helvetica Neue, Arial, sans-serif">${esc(t.caption)}</text>
<text x="40" y="${H - 14}" font-size="12" fill="#59615D" font-family="Inter, Helvetica Neue, Arial, sans-serif">myspikyprofile.com</text>
</svg>
`;
  };

  // ---------- concept diagram: three layers ----------
  const wrap = (s, max) => { const out = []; let cur = ""; for (const w of s.split(" ")) { if ((cur + " " + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); } if (cur) out.push(cur); return out; };
  const layersSvg = (l, mob, standalone = false) => {
    const c = T(l).concept, W = mob ? 340 : 720, pad = 18, font = standalone ? ' font-family="Inter, Helvetica Neue, Arial, sans-serif"' : "", max = mob ? 34 : 70;
    let y = 0, g = "";
    for (let i = 0; i < 3; i++) {
      const tl = wrap(c[i * 2], max), dl = wrap(c[i * 2 + 1], max), h = 22 + tl.length * 24 + dl.length * 22 + 12;
      g += `<rect x="1" y="${y + 1}" width="${W - 2}" height="${h}" rx="3" fill="${i === 1 ? "#EFECE5" : "#FFFFFF"}" stroke="#222625" stroke-width="1.5"/>`;
      g += `<rect x="1" y="${y + 1}" width="6" height="${h}" fill="#B04A21"/>`;
      let ty = y + 32;
      for (const t of tl) { g += `<text x="${pad + 8}" y="${ty}" font-size="19" font-weight="700" fill="#222625"${font}>${esc(t)}</text>`; ty += 24; }
      for (const t of dl) { g += `<text x="${pad + 8}" y="${ty}" font-size="16" fill="#59615D"${font}>${esc(t)}</text>`; ty += 22; }
      y += h + 2;
      if (i < 2) { g += `<path d="M${W / 2} ${y + 4} v18 m-7 -8 l7 8 l7 -8" fill="none" stroke="#B04A21" stroke-width="2"/>`; y += 28; }
    }
    return { g, W, H: y + 4 };
  };
  const conceptInline = (l) => {
    const c = T(l).concept, d = layersSvg(l, false), m = layersSvg(l, true);
    return `<figure class="al-fig" id="adapt-layers">
<svg class="al-svg al-desk" viewBox="0 0 ${d.W} ${d.H}" aria-hidden="true" focusable="false">${d.g}</svg>
<svg class="al-svg al-mob" viewBox="0 0 ${m.W} ${m.H}" aria-hidden="true" focusable="false">${m.g}</svg>
<ol class="visually-hidden">${[0, 1, 2].map((i) => `<li>${esc(c[i * 2])}: ${esc(c[i * 2 + 1])}</li>`).join("")}</ol>
</figure>`;
  };
  const conceptStandalone = (l) => {
    const c = T(l).concept, d = layersSvg(l, false, true), W = d.W + 80, H = d.H + 60;
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}" role="img" aria-labelledby="t">
<title id="t">${esc([0, 1, 2].map((i) => `${c[i * 2]}: ${c[i * 2 + 1]}`).join(". "))}</title>
<rect width="${W}" height="${H}" fill="#F7F5F0"/><g transform="translate(40 20)">${d.g}</g>
<text x="40" y="${H - 14}" font-size="12" fill="#59615D" font-family="Inter, Helvetica Neue, Arial, sans-serif">myspikyprofile.com</text>
</svg>
`;
  };
  const FILES = (l) => ({ cmp: `hidden-effort-adaptation-comparison-${SHORT[l]}`, layers: `adaptation-three-layers-${SHORT[l]}` });
  const dl = (l, k) => { const f = FILES(l)[k], u = UI[l]; return `<p class="ad-dl"><a href="/downloads/${f}.png" download>${esc(u.png)}</a> <span aria-hidden="true">·</span> <a href="/downloads/${f}.svg" download>${esc(u.svg)}</a></p>`; };
  const writeDownloads = (OUT) => {
    for (const l of LANGS) { const f = FILES(l); fs.writeFileSync(`${OUT}/downloads/${f.cmp}.svg`, compareStandalone(l)); fs.writeFileSync(`${OUT}/downloads/${f.layers}.svg`, conceptStandalone(l)); }
  };
  const downloadSvgs = () => LANGS.flatMap((l) => [[FILES(l).cmp, compareStandalone(l)], [FILES(l).layers, conceptStandalone(l)]]);

  // ---------- homepage section (English site) ----------
  const home = () => {
    const m = T("en-GB").msp;
    return `<section class="section adapt band-paper" id="adaptation" aria-labelledby="adapt-h">
  <div class="wrap adapt-grid">
    <div class="adapt-copy">
      <p class="eyebrow">${esc(m.eyebrow)}</p>
      <h2 id="adapt-h">${esc(m.headline)}</h2>
      <p class="lead">${esc(m.intro)}</p>
      <ul class="adapt-rec">${m.recognition.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      <p>${esc(m.closing)}</p>
      <p class="adapt-act"><a class="btn btn-primary" href="/discover/">${esc(m.cta)}</a> <a class="text-link" href="${route("en-GB")}">${esc(m.guideCta)} <span aria-hidden="true">→</span></a></p>
    </div>
    <div class="adapt-fig">${compareInline("en-GB")}</div>
  </div>
</section>`;
  };

  // ---------- guide body (shared by the English guide shell and the localized pages) ----------
  // Release of 13 Dec 2026: the final Gender & neurodivergence article replaces the earlier guide at the same URLs. Copy: `research` in
  // the content file, verbatim. Citations [n] link to the bibliography; each reference links back to every place it is cited.
  const R = (l) => T(l).research;
  const BACK = { "en-GB": "Back to text", de: "Zurück zum Text", es: "Volver al texto", fr: "Retour au texte" };
  const RFILES = (l) => ({ chart: `autism-prevalence-review-case-composition-${SHORT[l]}`, concept: `visible-performance-hidden-effort-concept-${SHORT[l]}` });
  const slugify = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const cites = (l) => {
    const back = {}; let n = 0;
    const link = (text) => esc(text).replace(/\[(\d+(?:, \d+)*)\]/g, (_, list) => "[" + list.split(", ").map((k) => { const id = `cite-${k}-${++n}`; (back[k] = back[k] || []).push(id); return `<a class="ad-cite" href="#ref-${k}" id="${id}">${k}</a>`; }).join(", ") + "]");
    return { link, back };
  };
  const rDl = (l, k) => `<p class="ad-dl"><a href="/downloads/${RFILES(l)[k]}.png" download>${esc(UI[l].png)}</a></p>`;
  const chartFig = (l, sec) => { const f = R(l).figureLabels.chart;
    return `<figure class="ad-rfig" id="research-composition"><a class="ad-rfig-a" href="/downloads/${RFILES(l).chart}.png"><img src="/downloads/${RFILES(l).chart}.png" width="1200" height="480" loading="lazy" decoding="async" alt="${esc(`${f[0]}. ${f[1]}. ${f[3]}: ${f[2]}. ${f[5]}: ${f[4]}.`)}"></a><figcaption>${esc(sec.caption)}</figcaption></figure>\n${rDl(l, "chart")}`; };
  const conceptFig = (l, sec) => { const f = R(l).figureLabels.concept;
    return `<figure class="ad-rfig" id="adapt-layers"><a class="ad-rfig-a" href="/downloads/${RFILES(l).concept}.png"><img src="/downloads/${RFILES(l).concept}.png" width="1200" height="630" loading="lazy" decoding="async" alt="${esc(`${f[0]}: ${f.slice(1).join(", ")}.`)}"></a><figcaption>${esc(sec.caption)}</figcaption></figure>\n${rDl(l, "concept")}`; };
  // Earlier English anchors stay valid (inbound links): each one now points to the section that carries its subject.
  const OLD = { 0: ["why-consider-gender-and-social-expectations"], 6: ["what-do-we-mean-by-masking-and-compensation", "what-might-hidden-effort-look-like"], 8: ["what-my-spiky-profile-can-and-cannot-tell-you"] };
  const guideBody = (l) => {
    const r = R(l), en = l === "en-GB", { link, back } = cites(l);
    const h2 = (t, id) => en ? `<h2>${esc(t)}</h2>` : `<h2 id="${id}">${esc(t)}</h2>`;
    const secs = r.sections.map((x, i) => {
      const anchors = (OLD[i] || []).filter(() => en).map((id) => `<span class="ad-anchor" id="${id}"></span>`).join("");
      const fig = i === 5 ? `\n${chartFig(l, x)}` : i === 6 ? `\n${conceptFig(l, x)}` : "";
      const cta = x.cta ? `\n<p class="ad-cta"><a class="btn btn-primary" href="${esc(x.cta.url)}" rel="noopener">${esc(x.cta.label)}</a></p>` : "";
      return `${anchors}${h2(x.h, slugify(x.h))}\n<p>${link(x.p)}</p>${fig}${cta}`;
    }).join("\n");
    const faq = `${h2(r.faqHeading, slugify(r.faqHeading))}\n<div class="ad-faq">${r.faq.map(([q, a], i) => `<details class="ad-faq-q" id="faq-${i + 1}"><summary><h3>${esc(q)}</h3></summary><p>${link(a)}</p></details>`).join("")}</div>`;
    const refs = `${h2(r.refsHeading, slugify(r.refsHeading))}\n<ol class="ad-refs">${r.refs.map((x, i) => {
      const k = String(i + 1), m = x.match(/^(.*?)\s*(https:\/\/doi\.org\/\S+)$/), txt = m ? m[1] : x, url = m ? m[2] : "";
      const bl = (back[k] || []).map((id, j) => `<a class="ad-back" href="#${id}" aria-label="${esc(BACK[l])}${back[k].length > 1 ? ` ${j + 1}` : ""}">↑</a>`).join(" ");
      return `<li id="ref-${k}">${esc(txt)}${url ? ` <a href="${url}" rel="noopener">${esc(url.replace("https://", ""))}</a>` : ""} ${bl}</li>`;
    }).join("")}</ol>`;
    return `${en ? `<ul class="ad-langs ad-glangs">${LANGS.map((x) => `<li><a href="${route(x)}" lang="${x}" hreflang="${x === "en-GB" ? "en-GB" : SHORT[x]}" aria-label="${esc(UI[x].lang)}"${x === l ? ' aria-current="page"' : ""}>${SHORT[x].toUpperCase()}</a></li>`).join("")}</ul>\n` : ""}<p class="ad-lead">${link(r.intro)}</p>
<p class="ad-scope">${esc(r.scope)}</p>
${compareInline(l)}
${dl(l, "cmp")}
${secs}
${faq}
${refs}`;
  };
  const faqLd = (l) => R(l).faq;

  // ---------- localized guide pages (DE, ES, FR): own lightweight chrome in the page language ----------
  const alternates = () => [...LANGS.map((l) => [l === "en-GB" ? "en-GB" : SHORT[l], route(l)]), ["x-default", route("en-GB")]];
  const switcher = (cur) => `<ul class="ad-langs">${LANGS.map((l) => `<li><a href="${route(l)}" lang="${l}" hreflang="${l === "en-GB" ? "en-GB" : SHORT[l]}" aria-label="${esc(UI[l].lang)}"${l === cur ? ' aria-current="page"' : ""}>${SHORT[l].toUpperCase()}</a></li>`).join("")}</ul>`;
  const localHeader = (l) => `<a class="skip" href="#main">${esc(UI[l].skip)}</a>
<header class="site-header ad-hdr"><div class="wrap header-inner">
<a class="brand" href="/" aria-label="My Spiky Profile">${wordmark()}</a>
<div class="ad-langnav">${switcher(l)}</div>
<div class="hdr-actions"><a class="btn btn-primary btn-nav ad-hdr-btn" href="${esc(CFG.discovery.url)}" rel="noopener">${esc(T(l).msp.cta)}</a></div>
</div></header>`;
  const localFooter = (l) => `<footer class="site-footer"><div class="wrap">
<div class="f-top"><div class="f-brand">${wordmark("on-dark")}</div><div class="f-nav ad-flangs">${switcher(l)}</div></div>
<p class="f-legal">© 2026 My Spiky Profile. Dr. Sven Mulfinger, Barcelona. <a href="/privacy/" lang="en-GB" hreflang="en-GB">Privacy</a> · <a href="/terms/" lang="en-GB" hreflang="en-GB">Terms</a></p>
</div></footer>`;
  const localPage = (l) => {
    const r = R(l), meta = { path: route(l), lang: l, title: r.title, description: r.description, schemaType: "Article", headline: r.title, updated: PUBLISHED, published: PUBLISHED,
      breadcrumb: [["My Spiky Profile", "/"], [r.category, "/guides/#scientific-research"], [r.title, route(l)]], alternates: alternates(), localized: true, bodyClass: "adapt-page", ui: "editorial", faqLd: faqLd(l), ogImageAlt: r.title };
    const body = `<article class="ad-article" aria-labelledby="ad-h"><div class="wrap ad-wrap">
<p class="ad-cat">${esc(r.category)}</p>
<h1 id="ad-h">${esc(r.title)}</h1>
<p class="ad-by"><span>Dr. Sven Mulfinger</span> <span aria-hidden="true">·</span> <time datetime="${PUBLISHED}">${esc(UI[l].date)}</time></p>
${guideBody(l)}
</div></article>`;
    return { meta, body };
  };
  // Knowledge Hub and Scientific evidence features: title, navigation description and SEO description, as supplied.
  const hubFeature = () => {
    const r = R("en-GB");
    return `<section class="section hub-solo band-paper ad-hubfeat" id="gender-and-adaptation" aria-labelledby="adhub-h"><div class="wrap hub-solo-grid">
<div><p class="ed-label">${esc(r.category)}</p><h2 id="adhub-h">${esc(r.title)}</h2></div>
<div><p class="lead">${esc(r.description)}</p><p class="hub-solo-act"><a class="btn btn-primary" href="${route("en-GB")}">${esc(r.navLabel)}</a></p></div>
</div></section>`;
  };
  const evidenceFeature = () => {
    const r = R("en-GB");
    return `<aside class="ad-evfeat" aria-labelledby="adev-h"><p class="ed-label">${esc(r.navLabel)}</p><p class="ad-evfeat-t" id="adev-h"><a href="${route("en-GB")}">${esc(r.title)}</a></p><p>${esc(r.navDesc)}</p></aside>`;
  };
  const perspLink = () => `<p class="ad-plink"><a class="text-link" href="${route("en-GB")}">${esc(T("en-GB").msp.guideCta)} <span aria-hidden="true">→</span></a></p>`;
  const macro = { home, hubfeature: hubFeature, evidence: evidenceFeature, persp: perspLink, guide: () => guideBody("en-GB") };
  return { C, R, LANGS, route, alternates, localPage, localHeader, localFooter, macro, writeDownloads, downloadSvgs, FILES, RFILES, UI, SHORT, faqLd };
}
