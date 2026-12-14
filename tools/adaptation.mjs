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
  "en-GB": { skip: "Skip to content", lang: "EN: read in English", faq: "Frequently asked questions", png: "Download PNG", svg: "Download SVG", pdf: "Download PDF", framework: "https://neurodisruptors.com/framework/", locale: "en_GB", date: "14 December 2026" },
  de: { skip: "Zum Inhalt springen", lang: "DE: auf Deutsch lesen", faq: "Fragen und Antworten", png: "PNG herunterladen", svg: "SVG herunterladen", pdf: "PDF herunterladen", framework: "https://neurodisruptors.com/de/framework/", locale: "de_DE", date: "14. Dezember 2026" },
  es: { skip: "Saltar al contenido", lang: "ES: leer en español", faq: "Preguntas frecuentes", png: "Descargar PNG", svg: "Descargar SVG", pdf: "Descargar PDF", framework: "https://neurodisruptors.com/es/framework/", locale: "es_ES", date: "14 de diciembre de 2026" },
  fr: { skip: "Aller au contenu", lang: "FR : lire en français", faq: "Questions fréquentes", png: "Télécharger le PNG", svg: "Télécharger le SVG", pdf: "Télécharger le PDF", framework: "https://neurodisruptors.com/fr/framework/", locale: "fr_FR", date: "14 décembre 2026" },
};
export const PUBLISHED = "2026-12-13";
export const UPDATED = "2026-12-14"; // Gender, adaptation and invisible effort (14 Dec 2026)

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
  // Release of 14 Dec 2026 (Gender, adaptation and invisible effort): the contract copy replaces the earlier article at the same URLs.
  // Copy: `research` in the content file, verbatim. Citations [n], [n,m] and [n–m] link to the bibliography; each reference links back to
  // every place it is cited. Sentences listed in `withheld` (scientific gate) are removed here and reported in the release notes.
  const R = (l) => T(l).research;
  const BACK = { "en-GB": "Back to text", de: "Zurück zum Text", es: "Volver al texto", fr: "Retour au texte" };
  const slugify = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const cites = () => {
    const back = {}; let n = 0;
    const one = (k) => { const id = `cite-${k}-${++n}`; (back[k] = back[k] || []).push(id); return { id, html: `<a class="ad-cite" href="#ref-${k}" id="${id}">${k}</a>` }; };
    // [1], [2,3], [1,8], [17–19]: the visible text stays exactly as written. In a range the endpoints are links and every number inside
    // it links back to the start of the range.
    const link = (text) => esc(text).replace(/\[(\d+(?:[,–]\d+)*)\]/g, (_, list) => "[" + list.split(",").map((part) => {
      const rg = part.split("–"); if (rg.length === 1) return one(rg[0]).html;
      const a = one(rg[0]); for (let k = +rg[0] + 1; k < +rg[1]; k++) (back[k] = back[k] || []).push(a.id); return `${a.html}–${one(rg[1]).html}`;
    }).join(",") + "]");
    return { link, back };
  };
  const visible = (l, i, p) => (R(l).withheld || []).filter((w) => w.section === i).reduce((s, w) => s.replace(" " + w.sentence, "").replace(w.sentence + " ", "").replace(w.sentence, ""), p);
  // Figures: the supplied SVG with the supplied PNG as fallback, at their native aspect ratio. The adjacent paragraph is the accessible
  // description (aria-describedby) and the alt text carries the figure's own labels and values, taken from the supplied SVG text.
  const FIGDATA = (l, n) => {
    const f = R(l).sections.find((s) => s.fig && s.fig.n === n).fig, svg = fs.readFileSync(`${SRC}/downloads/${f.file}.svg`, "utf8");
    const words = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].trim()).filter((t) => t && !/^\d+$/.test(t));
    const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    return { ...f, words, w: Math.round(+vb[1] * 2.5), h: Math.round(+vb[2] * 2.5) };
  };
  // Alt text: each label with its value, in the figure's own words and numbers (order of the text in the supplied SVG, checked in all four languages).
  const ALT = {
    1: ([axis, a, b, va, vb]) => `${a} (${va}), ${b} (${vb}). ${axis}`,
    2: ([axis, a, b, va, vb]) => `${a} (${va}), ${b} (${vb}). ${axis}`,
    3: ([x1, x2, x3, note, pa, pb]) => `${pa}, ${pb}. ${x1}, ${x2}, ${x3}. ${note}`,
    4: ([r1, r2, p1, p2, p3, p4, c1, c2, c3]) => `${r1} (${c1} ${p1}, ${c2} ${p3}). ${r2} (${c1} ${p2}, ${c2} ${p4}, ${c3}).`,
  };
  const altText = (f) => ALT[f.n](f.words);
  const figHtml = (l, n, descId, link) => {
    const f = FIGDATA(l, n), base = `/downloads/${f.file}`;
    return `<figure class="ad-gfig" id="figure-${n}" aria-describedby="${descId}">
<picture><source srcset="${base}.svg" type="image/svg+xml"><img src="${base}.png" width="${f.w}" height="${f.h}" loading="lazy" decoding="async" alt="${esc(altText(f))}"></picture>
<figcaption>${link(f.caption)}</figcaption>
</figure>
<p class="ad-dl"><a href="${base}.png" download>${esc(UI[l].png)}</a> <span aria-hidden="true">·</span> <a href="${base}.svg" download>${esc(UI[l].svg)}</a> <span aria-hidden="true">·</span> <a href="${base}.pdf" download>${esc(UI[l].pdf)}</a></p>`;
  };
  // Every anchor of the article of 13 Dec 2026 stays valid (ids read from the built pages of that release): each old id now sits at the
  // section that carries its subject; old FAQ and reference anchors sit at the references.
  const LEGACY = {"en-GB": {"0": ["sex-gender-and-recognition", "why-consider-gender-and-social-expectations"], "1": ["adhd-difficulties-that-may-go-unnoticed"], "3": ["autism-camouflaging-and-recognition", "research-composition"], "5": ["dyslexia-recognition-is-not-the-same-as-reading-ability"], "6": ["giftedness-iq-and-overlapping-experiences"], "8": ["who-has-science-studied"], "7": ["the-invisible-cost-of-adaptation", "what-might-hidden-effort-look-like", "adapt-compare", "adapt-layers"], "10": ["what-leaders-can-do"], "9": ["explore-your-own-experience", "what-my-spiky-profile-can-and-cannot-tell-you"], "refs": ["frequently-asked-questions", "scientific-references", "faq-1", "faq-2", "faq-3", "faq-4", "faq-5", "faq-6", "faq-7", "faq-8", "faq-9"], "4": ["what-do-we-mean-by-masking-and-compensation"]}, "de": {"0": ["geschlecht-soziale-rollen-und-erkennung"], "1": ["adhs-schwierigkeiten-die-unbemerkt-bleiben-konnen"], "3": ["autismus-masking-und-erkennung", "research-composition"], "5": ["legasthenie-erkennung-und-lesefahigkeit-sind-nicht-dasselbe"], "6": ["hochbegabung-iq-und-uberschneidungen"], "8": ["wer-wurde-in-der-forschung-untersucht"], "7": ["der-unsichtbare-aufwand-der-anpassung", "adapt-compare", "adapt-layers"], "10": ["was-fuhrungskrafte-tun-konnen"], "9": ["erkunde-deine-eigene-erfahrung"], "refs": ["haufige-fragen", "wissenschaftliche-quellen", "faq-1", "faq-2", "faq-3", "faq-4", "faq-5", "faq-6", "faq-7", "faq-8", "faq-9"]}, "es": {"0": ["sexo-genero-y-reconocimiento"], "1": ["tdah-dificultades-que-pueden-pasar-desapercibidas"], "3": ["autismo-camuflaje-y-reconocimiento", "research-composition"], "5": ["dislexia-detectar-una-dificultad-no-equivale-a-medir-la-lectura"], "6": ["altas-capacidades-ci-y-experiencias-que-coinciden"], "8": ["a-quien-ha-estudiado-la-ciencia"], "7": ["el-coste-invisible-de-adaptarse", "adapt-compare", "adapt-layers"], "10": ["que-pueden-hacer-los-lideres"], "9": ["explora-tu-propia-experiencia"], "refs": ["preguntas-frecuentes", "referencias-cientificas", "faq-1", "faq-2", "faq-3", "faq-4", "faq-5", "faq-6", "faq-7", "faq-8", "faq-9"]}, "fr": {"0": ["sexe-genre-et-reconnaissance"], "1": ["tdah-des-difficultes-parfois-peu-visibles"], "3": ["autisme-camouflage-et-reconnaissance", "research-composition"], "5": ["dyslexie-reperage-et-capacite-de-lecture"], "6": ["haut-potentiel-intellectuel-qi-et-experiences-associees"], "8": ["qui-la-science-a-t-elle-etudie"], "7": ["le-cout-invisible-de-l-adaptation", "adapt-compare", "adapt-layers"], "10": ["ce-que-les-dirigeants-peuvent-faire"], "9": ["explorez-votre-propre-experience"], "refs": ["questions-frequentes", "references-scientifiques", "faq-1", "faq-2", "faq-3", "faq-4", "faq-5", "faq-6", "faq-7", "faq-8", "faq-9"]}};
  const legacy = (l) => LEGACY[l] || {};
  const hubSlug = (t) => esc(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); // the English guide template's own rule (tools/hub.mjs)
  const ids = (l) => { const r = R(l); return { secs: r.sections.map((s) => (l === "en-GB" ? hubSlug(s.h) : slugify(s.h))), refs: l === "en-GB" ? hubSlug(r.refsHeading) : slugify(r.refsHeading) }; };
  const guideBody = (l) => {
    const r = R(l), en = l === "en-GB", { link, back } = cites(), I = ids(l), old = legacy(l), taken = new Set([...I.secs, I.refs, "figure-1", "figure-2", "figure-3", "figure-4"]);
    const anchors = (k) => [...new Set(old[k] || [])].filter((id) => !taken.has(id)).map((id) => `<span class="ad-anchor" id="${id}"></span>`).join("");
    const h2 = (t, id) => en ? `<h2>${esc(t)}</h2>` : `<h2 id="${id}">${esc(t)}</h2>`;
    const secs = r.sections.map((x, i) => {
      const pid = `ad-p-${i + 1}`, para = link(visible(l, i, x.p)), fig = x.fig ? `\n${figHtml(l, x.fig.n, pid, link)}` : "", last = i === r.sections.length - 1; // paragraph first: citation back-links follow reading order
      const cta = last ? `\n<p class="ad-cta"><a class="btn btn-primary" href="${esc(r.cta.url)}" rel="noopener">${esc(r.cta.label)}</a></p>` : "";
      return `${anchors(i)}${h2(x.h, I.secs[i])}\n<p id="${pid}">${para}</p>${fig}${cta}`;
    }).join("\n");
    const refs = `${anchors("refs")}${h2(r.refsHeading, I.refs)}\n<ol class="ad-refs">${r.refs.map((x, i) => {
      const k = String(i + 1), m = x.match(/^(.*?)\s*(https:\/\/doi\.org\/\S+)$/), txt = m ? m[1] : x, url = m ? m[2] : "";
      const bl = (back[k] || []).map((id, j) => `<a class="ad-back" href="#${id}" aria-label="${esc(BACK[l])}${back[k].length > 1 ? ` ${j + 1}` : ""}">↑</a>`).join(" ");
      return `<li id="ref-${k}">${esc(txt)}${url ? ` <a href="${url}" rel="noopener noreferrer">${esc(url.replace("https://", ""))}</a>` : ""} ${bl}</li>`;
    }).join("")}</ol>`;
    // Reciprocal contextual links (English pages only, existing site labels): the four perspective pages link here through {{adapt:persp}}.
    const rel = en ? `\n<nav class="ad-rel" aria-labelledby="ad-rel-h"><p class="ad-rel-h" id="ad-rel-h">Understand your mind</p><ul>${[["ADHD", "/understand-your-mind/adhd/"], ["Autism", "/understand-your-mind/autism/"], ["Dyslexia", "/understand-your-mind/dyslexia/"], ["Giftedness", "/understand-your-mind/giftedness/"]].map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></nav>` : "";
    return `${en ? `<ul class="ad-langs ad-glangs">${LANGS.map((x) => `<li><a href="${route(x)}" lang="${x}" hreflang="${x === "en-GB" ? "en-GB" : SHORT[x]}" aria-label="${esc(UI[x].lang)}"${x === l ? ' aria-current="page"' : ""}>${SHORT[x].toUpperCase()}</a></li>`).join("")}</ul>\n` : ""}<p class="ad-lead">${link(r.intro)}</p>
${secs}${rel}
${refs}`;
  };
  const faqLd = () => null; // 14 Dec 2026: the article has no visible FAQ, so no FAQPage (contract section 02)
  // Reading time from the actual locale copy (visible article text), the same rule as the English guide template (220 words a minute).
  const minutes = (l) => { const r = R(l), t = [r.intro, ...r.sections.flatMap((s, i) => [s.h, visible(l, i, s.p)])].join(" "); return Math.max(1, Math.round(t.split(/\s+/).filter(Boolean).length / 220)); };
  // ImageObject and image sitemap entries for the four figures in each language.
  const images = (l) => [1, 2, 3, 4].map((n) => { const f = FIGDATA(l, n); return { id: `figure-${n}`, file: f.file, caption: f.caption.replace(/\s*\[[^\]]+\]\s*/g, " ").trim() || f.caption, alt: altText(f), w: f.w, h: f.h }; });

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
    const r = R(l), I = ids(l), meta = { path: route(l), lang: l, title: r.title, description: r.description, schemaType: "Article", headline: r.title, updated: UPDATED, published: PUBLISHED,
      breadcrumb: [["My Spiky Profile", "/"], [r.category, "/guides/#scientific-research"], [r.title, route(l)]], alternates: alternates(), localized: true, bodyClass: "adapt-page", ui: "editorial", faqLd: faqLd(l), ogImageAlt: r.title };
    // Linked contents in the page language: labelled by the article title (no new interface wording), section headings and the references.
    const toc = `<nav class="ad-toc" aria-labelledby="ad-h"><ol>${r.sections.map((s, i) => `<li><a href="#${I.secs[i]}">${esc(s.h)}</a></li>`).join("")}<li><a href="#${I.refs}">${esc(r.refsHeading)}</a></li></ol></nav>`;
    const body = `<article class="ad-article" aria-labelledby="ad-h"><div class="wrap ad-wrap">
<p class="ad-cat">${esc(r.category)}</p>
<h1 id="ad-h">${esc(r.title)}</h1>
<p class="ad-by"><span>Dr. Sven Mulfinger</span> <span aria-hidden="true">·</span> <time datetime="${UPDATED}">${esc(UI[l].date)}</time> <span aria-hidden="true">·</span> <span class="ad-min"><svg class="ad-clock" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>${minutes(l)} min</span></p>
${toc}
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
  const macro = { home, hubfeature: hubFeature, evidence: evidenceFeature, persp: perspLink }; // 14 Dec 2026: the English guide body is static HTML (expanded leadership guide)
  return { C, R, LANGS, route, alternates, localPage, localHeader, localFooter, macro, writeDownloads, downloadSvgs, FILES, UI, SHORT, faqLd, images, minutes };
}
