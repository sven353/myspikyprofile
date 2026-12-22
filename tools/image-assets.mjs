// Image SEO and visual discovery (22 Dec 2026). Reads src/content/image-assets.json, the single source for the embedded previews,
// the visual library, the Pinterest pack and the image registry. Rendering helpers only: no network, no script, no tracking.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const ASSETS = JSON.parse(fs.readFileSync(ROOT + "/src/content/image-assets.json", "utf8")).assets;
export const byId = Object.fromEntries(ASSETS.map((a) => [a.id, a]));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const dims = (file) => { const b = fs.readFileSync(`${ROOT}/src/downloads/${file}.png`); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
const has = (f) => fs.existsSync(`${ROOT}/src/downloads/${f}`);
export const smallest = (file) => [600, 1200].map((w) => `/downloads/${file}-${w}.webp`).find((u) => has(u.split("/").pop())) || `/downloads/${file}.png`;
export function srcset(file) { const s = [600, 1200].filter((w) => has(`${file}-${w}.webp`)).map((w) => `/downloads/${file}-${w}.webp ${w}w`); return s.length ? s.join(", ") : ""; }
// A compact visible preview of an existing, reviewed figure, placed next to the interactive version. The picture is a link to the full-size file.
export function imgpv(id, warn = () => {}) {
  const a = byId[id]; if (!a) { warn("unknown image asset " + id); return ""; }
  const { w, h } = dims(a.file), base = `/downloads/${a.file}`, ss = srcset(a.file), hid = `imgpv-${a.id}`;
  return `<aside class="imgpv" aria-labelledby="${hid}-h"><figure id="${hid}" class="imgpv-fig"><a class="imgpv-img" href="${base}.png"><img src="${smallest(a.file)}"${ss ? ` srcset="${ss}" sizes="(min-width: 48rem) 24rem, 92vw"` : ""} width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(a.alt)}"></a><figcaption><p class="imgpv-h" id="${hid}-h">${esc(a.headline)}</p><p>${esc(a.caption)}</p><p class="imgpv-act"><a href="${base}.png">View full-size image<span class="visually-hidden">: ${esc(a.headline)}</span></a> <a href="${base}.png" download>Download image<span class="visually-hidden">: ${esc(a.headline)}</span></a></p></figcaption></figure></aside>`;
}
// The Visual Library page body: one compact grid per category that has at least one published asset. Empty categories are omitted.
export const CATEGORIES = ["Understanding Spiky Profiles", "Neurodivergent perspectives", "Understanding your energy", "Free worksheets", "Other minds", "Work and leadership"];
export function library() {
  return CATEGORIES.map((c, i) => {
    const items = ASSETS.filter((a) => a.category === c); if (!items.length) return "";
    const li = items.map((a) => { const { w, h } = dims(a.file), base = `/downloads/${a.file}`, ss = srcset(a.file), hid = `vl-${a.id}`;
      return `<li class="vl-item"><figure><a class="vl-img" href="${a.landing}#${a.anchor_id}"><img src="${smallest(a.file)}"${ss ? ` srcset="${ss}" sizes="(min-width: 64rem) 22rem, (min-width: 40rem) 45vw, 92vw"` : ""} width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(a.alt)}"></a><figcaption><h3 id="${hid}">${esc(a.headline)}</h3><p><a href="${a.landing}#${a.anchor_id}">View illustration<span class="visually-hidden">: ${esc(a.headline)}</span></a></p></figcaption></figure></li>`; }).join("");
    return `<section class="vl-cat" aria-labelledby="vl-c${i}"><h2 id="vl-c${i}">${esc(c)}</h2><ul class="vl-grid">${li}</ul></section>`; }).join("\n");
}
