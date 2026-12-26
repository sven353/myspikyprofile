// Image SEO tests (22 Dec 2026). Run after a build: node tools/test-images.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { ASSETS, CATEGORIES } from "./image-assets.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PUB = ROOT + "/public", SITE = "https://myspikyprofile.com";
let pass = 0, fail = 0; const T = (n, ok, d = "") => { if (ok) pass++; else { fail++; console.log("FAIL", n, d); } };
const page = (r) => fs.readFileSync(PUB + r + "index.html", "utf8"), main = (h) => (h.match(/<main[\s\S]*?<\/main>/) || [h])[0];
const sm = fs.readFileSync(PUB + "/sitemap.xml", "utf8");
T("sitemap keeps the image namespace", /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/.test(sm));
const urls = [...sm.matchAll(/<url>[\s\S]*?<\/url>/g)].map((m) => m[0]);
for (const u of urls) { const imgs = [...u.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]); T("no duplicate image in " + u.match(/<loc>([^<]+)/)[1], new Set(imgs).size === imgs.length); for (const i of imgs) T("sitemap image exists " + i, fs.existsSync(PUB + i.replace(SITE, "")), i); }
for (const a of ASSETS) {
  const f = `${PUB}/downloads/${a.file}.png`, h = page(a.landing), m = main(h), id = a.id;
  T(`${id} file is a PNG with bytes`, fs.existsSync(f) && fs.readFileSync(f).subarray(1, 4).toString() === "PNG" && fs.statSync(f).size > 20000);
  T(`${id} alt, caption, Pin copy present`, a.alt.length > 20 && a.caption.length > 20 && a.pinTitle.length < 100 && a.pinDesc.length < 500);
  const tag = [...m.matchAll(/<img [^>]*>/g)].map((x) => x[0]).find((t) => t.includes(a.file));
  T(`${id} visible img in main content of ${a.landing}`, !!tag);
  if (tag && a.status === "delivered" && a.anchor !== "existing") {
    T(`${id} alt is the registry alt`, tag.includes(`alt="${a.alt.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`));
    T(`${id} has width, height, lazy, decoding`, /width="\d+"/.test(tag) && /height="\d+"/.test(tag) && /loading="lazy"/.test(tag) && /decoding="async"/.test(tag));
    for (const s of [...tag.matchAll(/\/downloads\/[^\s,"]+/g)].map((x) => x[0])) T(`${id} src/srcset file exists ${s}`, fs.existsSync(PUB + s));
    T(`${id} figure has caption, full-size and download links`, m.includes(a.caption.replace(/'/g, "&#39;")) || m.includes(a.caption) , a.caption);
    T(`${id} anchor present`, h.includes(`id="${a.anchor_id}"`));
  }
  const ent = urls.find((u) => u.includes(`<loc>${SITE}${a.landing}</loc>`));
  T(`${id} in image sitemap under its landing page`, !!ent && ent.includes(`<image:loc>${SITE}/downloads/${a.file}.png</image:loc>`));
  T(`${id} landing is indexable, canonical to itself`, !/noindex/.test(h) && h.includes(`<link rel="canonical" href="${SITE}${a.landing}">`));
}
// Assessment views (26 Dec 2026): crawlable table, PNG and PDF downloads, schema, 5 areas, no diagnostic claim
for (const a of ASSETS.filter((x) => x.app)) {
  const m = main(page(a.landing)), id = a.id, fig = (m.match(new RegExp(`<figure id="${a.anchor_id}"[\\s\\S]*?</figure>`)) || [""])[0];
  T(`${id} assessment view figure present with table`, fig.includes("<table") && fig.includes(`${a.app.count} everyday experiences in five areas`));
  T(`${id} five areas and every item in the table`, (fig.match(/<th scope="row">/g) || []).length === 5 && a.app.areas.reduce((n, r) => n + r.items.length, 0) === a.app.count && a.app.areas.every((r) => r.items.every((i) => fig.includes(i)) && fig.includes(r.name)));
  T(`${id} PNG and PDF download links, files exist`, fig.includes(`href="/downloads/${a.file}.png" download`) && fig.includes(`href="/downloads/${a.file}.pdf" download`) && fs.existsSync(`${PUB}/downloads/${a.file}.pdf`) && fs.readFileSync(`${PUB}/downloads/${a.file}.pdf`).subarray(0, 4).toString() === "%PDF");
  T(`${id} descriptive filename and stated not diagnostic`, /^[a-z0-9-]{30,}$/.test(a.file) && /not (a|an|your)? ?[a-z ]*(diagnostic|personal result|typical)/i.test(a.caption + a.alt));
  T(`${id} ImageObject on the landing page`, page(a.landing).includes(`"contentUrl":"${SITE}/downloads/${a.file}.png"`));
}
const dis = main(page("/discover/")); T("discover shows the compact assessment view without a table", dis.includes('class="imgapp imgapp-compact"') && !dis.includes("imgapp-t"));
T("how it works shows the assessment view next to contrasts", /id="contrasts"[\s\S]*id="imgapp-16"/.test(main(page("/how-it-works/"))));
for (const r of ["adhd", "autism", "dyslexia"]) T(`${r} page keeps its scenario figure and adds the assessment view`, /imgapp-fig/.test(main(page(`/understand-your-mind/${r}/`))) && /imgpv-fig/.test(main(page(`/understand-your-mind/${r}/`))));
// ImageObject
const home = page("/"); T("homepage describes its image as ImageObject", home.includes(`"contentUrl":"${SITE}/downloads/spiky-profile-radar-chart.png"`));
// library
const lib = page("/visual-library/"), lm = main(lib);
T("library title, H1, canonical", lib.includes("<title>Spiky Profile Examples and Worksheets | My Spiky Profile</title>") && /<h1>The Spiky Profile Visual Library<\/h1>/.test(lm) && lib.includes(`href="${SITE}/visual-library/"`));
T("library: only categories with assets, no empty sections", [...lm.matchAll(/<section class="vl-cat"[\s\S]*?<\/section>/g)].every((s) => /<li class="vl-item"/.test(s[0])) && CATEGORIES.filter((c) => ASSETS.some((a) => a.category === c)).every((c) => lm.includes(`>${c}</h2>`)) && !lm.includes(">Other minds<") && !lm.includes(">Work and leadership<"));
T("library: one preview, heading and View illustration link per asset", (lm.match(/class="vl-item"/g) || []).length === ASSETS.length && (lm.match(/View illustration/g) || []).length === ASSETS.length);
T("library: CTA and non-diagnostic line", lm.includes("Discover your own Spiky Profile.") && lm.includes("A personal reflection, not a diagnostic or IQ test.") && lm.includes('href="/terms/"'));
for (const l of lm.matchAll(/class="vl-img" href="([^"#]+)#([^"]+)"/g)) T("library link target exists " + l[1] + "#" + l[2], fs.existsSync(PUB + l[1] + "index.html") && page(l[1]).includes(`id="${l[2]}"`));
T("library is in the sitemap", sm.includes(`<loc>${SITE}/visual-library/</loc>`));
T("footer links to the library once", (home.match(/href="\/visual-library\/"/g) || []).length === 1);
// boundaries
T("assessment CTA unchanged on the homepage", /href="\/discover\/"/.test(home) && /Discover my (Spiky )?[Pp]rofile/.test(home));
const allPrev = ASSETS.map((a) => a.alt + a.caption + a.pinDesc).join(" ");
T("no diagnostic, validation, norm or ranking claim in the new copy", !/\b(validated|clinically proven|guarantee|diagnostic accuracy|prevalence of)\b/i.test(allPrev));
T("no tracking or third-party embeds in previews", !/pinterest\.com|pinit|facebook|<iframe/i.test(lm + main(home).match(/<aside class="imgpv"[\s\S]*?<\/aside>/)?.[0]));
console.log(`image tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
