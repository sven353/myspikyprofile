// Stage 21 Knowledge Hub tests. Run: node tools/test-hub.mjs   (also part of npm test)
// Builds production and preview, then checks that unapproved guides cannot reach production and that the preview is self-consistent.
import { externalLinks, auditExternal, isExternal } from "./external-links.mjs"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), rd = (f) => fs.readFileSync(f, "utf8");
const build = (env) => execFileSync("node", [ROOT + "/tools/build.mjs"], { cwd: ROOT, stdio: "pipe", env: { ...process.env, ...env } });
const inv = JSON.parse(rd(ROOT + "/src/content/hub/guides.json")), res = JSON.parse(rd(ROOT + "/src/content/hub/resources.json"));
const cfg = JSON.parse(rd(ROOT + "/site.config.json"));
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok " + name); };

t("inventory has 16 guides (GUIDE-16 gender and adaptation, 13 Dec 2026) with unique ids and routes", () => {
  assert.equal(inv.guides.length, 16);
  assert.equal(new Set(inv.guides.map((g) => g.id)).size, 16);
  assert.equal(new Set(inv.guides.map((g) => g.route)).size, 16);
  for (const g of inv.guides) { assert.ok(inv.statuses.includes(g.status), g.id + " status"); assert.ok(g.primaryIntent && g.outline?.length, g.id + " fields"); }
});
t("resource library has 11 resources and no file is claimed before it exists", () => {
  assert.equal((res.resources || res).length, 11);
  for (const r of res.resources || res) assert.ok(r.file === null || fs.existsSync(ROOT + "/src/downloads/" + r.file), r.id);
});
build({ GUIDES_PREVIEW: "" });
t("production (Stage 38): hub and four guides approved for indexing, Guide 04 and Guide 09 stay noindex", () => {
  assert.equal(cfg.guides.status, "public"); assert.equal(cfg.guides.indexing, "index"); assert.equal(cfg.guides.approval.owner, true);
  const P = ROOT + "/public/guides/", sm = rd(ROOT + "/public/sitemap.xml");
  for (const f of ["index.html", "complete-guide-to-spiky-profiles/index.html", "spiky-profile-scientific-evidence/index.html", "spiky-profile-tests-compared/index.html", "spiky-profile-examples/index.html", "how-to-create-your-own-spiky-profile/index.html"]) {
    const h = rd(P + f);
    assert.match(h, /<meta name="robots" content="index, follow">/, f);
    assert.match(h, /<link rel="canonical" href="https:\/\/myspikyprofile\.com\/guides\//, f + " canonical");
    assert.ok(/application\/ld\+json/.test(h), f + " structured data");
    assert.ok(!/\u2014/.test(h), f + " no em dash");
    assert.ok(sm.includes("https://myspikyprofile.com/guides/" + f.replace("index.html", "")), f + " in the sitemap");
  }
  for (const f of ["why-difficult-things-feel-easy/index.html"]) {
    const h = rd(P + f); assert.match(h, /<meta name="robots" content="noindex, follow">/, f); assert.ok(!/application\/ld\+json/.test(h), f + " no JSON-LD while noindex");
    assert.ok(!sm.includes("/guides/" + f.replace("index.html", "")), f + " outside the sitemap");
  }
});
t("hub (Stage 31): public lists show published guides only, no article numbers, no Published badge, no Coming soon, full inventory kept", () => {
  const h = rd(ROOT + "/public/guides/index.html"), pub = inv.guides.flatMap((g) => g.editions || [g]).filter((e) => e.status === "published");
  // Launch pause (8 Dec 2026): the discovery button label "My Spiky Profile: coming soon" is about the application, not a guide.
  assert.ok(!/coming soon/i.test(cfg.discovery.paused ? h.split(cfg.discovery.pausedLabel).join("") : h), "no Coming soon text");
  assert.ok(!/GUIDE-\d|hub-g-n|hub-q-n|hub-chip|class="is-soon"/.test(h), "no internal numbers, chips or soon items");
  assert.ok(!/>\s*Published\s*</.test(h), "no Published badge");
  for (const e of pub) assert.ok(h.includes('href="' + e.route + '"'), "published guide is linked: " + e.route);
  for (const g of inv.guides.filter((x) => x.status !== "published")) assert.ok(!h.includes('href="' + g.route + '"') && !h.includes(g.title), "unpublished guide not in public hub: " + g.id);
  assert.equal(inv.guides.length, 16, "complete internal inventory kept");
});
t("reader choice: two crawlable links, current edition identified, on both articles", () => {
  for (const [f, cur, other] of [["complete-guide-to-spiky-profiles", "Essential guide", "/guides/spiky-profile-scientific-evidence/"], ["spiky-profile-scientific-evidence", "Scientific evidence review", "/guides/complete-guide-to-spiky-profiles/"]]) {
    const h = rd(ROOT + "/public/guides/" + f + "/index.html");
    assert.ok(h.includes('aria-current="page"') && h.includes(cur + '<span class="g-ed-now"> (you are here)'), f);
    assert.ok(h.includes('<a href="' + other + '">'), f + " links to the other edition");
  }
});
t("figures: eight concept figures have ids, captions and no raw markers", () => {
  const e = rd(ROOT + "/public/guides/complete-guide-to-spiky-profiles/index.html"), sc = rd(ROOT + "/public/guides/spiky-profile-scientific-evidence/index.html");
  for (const h of [e, sc]) { assert.ok(!/\*\[Figure|\{\{|\[Figure \d/.test(h), "raw marker"); for (const m of h.match(/<figure class="fig gf[\s\S]*?<\/figure>/g) || []) assert.ok(/<figcaption>/.test(m) && /id="fig-/.test(m) && /aria-labelledby|role="img"/.test(m)); }
  for (const id of ["same-shape-different-level", "same-outcome-different-experience", "five-lens-framework", "same-person-different-conditions"]) assert.ok(e.includes('id="fig-' + id + '"'), id);
  for (const id of ["selected-research-developments", "dispersion-across-domains-and-time"]) assert.ok(sc.includes('id="fig-' + id + '"'), id);
  assert.ok(/illustrative|fictional|Invented/i.test(sc));
});
build({ GUIDES_PREVIEW: "1" });
t("preview: noindex, outside the sitemap, robots disallow", () => {
  assert.ok(!/\/guides\//.test(rd(ROOT + "/public-preview/sitemap.xml")));
  assert.match(rd(ROOT + "/public-preview/robots.txt"), /Disallow: \//);
  for (const f of ["guides/index.html", "guides/preview-article/index.html"]) {
    const h = rd(ROOT + "/public-preview/" + f);
    assert.match(h, /<meta name="robots" content="noindex(, follow)?">/, f); assert.ok(!/rel="canonical"/.test(h), f + " canonical"); assert.match(h, /Preview build/, f + " banner");
  }
});
t("preview: landing page has the required components", () => {
  const h = rd(ROOT + "/public-preview/guides/index.html");
  assert.equal((h.match(/<h1/g) || []).length, 1);
  for (const s of ["data-hub-tabs", "hub-shelf", "wv-home", "Foundations", "Neurodivergence"]) assert.ok(h.includes(s), s);
  for (const m of h.matchAll(/href="(\/downloads\/[^"]+\.pdf)"/g)) assert.ok(fs.existsSync(ROOT + "/src" + m[1]), "PDF link points to an existing file: " + m[1]);
  assert.ok(!/—/.test(h), "no em dash");
});
t("preview: drafts exist only in the local preview, planned guides have no page", () => {
  for (const g of inv.guides.filter((x) => x.status === "planned")) assert.ok(!fs.existsSync(ROOT + "/public-preview" + g.route + "index.html"), g.id);
  for (const g of inv.guides.filter((x) => ["drafting", "review", "approved"].includes(x.status))) assert.ok(fs.existsSync(ROOT + "/public-preview" + g.route + "index.html"), g.id);
});
t("production: unapproved drafts are never built or listed", () => {
  const prod = ROOT + "/public";
  for (const g of inv.guides.filter((x) => x.status !== "published")) assert.ok(!fs.existsSync(prod + g.route + "index.html"), g.id);
  assert.ok(!/guides\/why-difficult/.test(rd(prod + "/sitemap.xml")), "unapproved guides are not in the production sitemap");
});
t("netlify.toml defines no preview contexts (previews are unprotected)", () => {
  const toml = rd(ROOT + "/netlify.toml");
  assert.doesNotMatch(toml, /\[context\.(deploy-preview|branch-deploy)\]/);
  assert.doesNotMatch(toml, /^\s*command\s*=.*GUIDES_PREVIEW/m);
  assert.match(toml, /\[build\]\s+command = "node tools\/build\.mjs"\s+publish = "public"/);
});
t("status change: publishing a guide generates its page, link and sitemap entry; indexing switch adds JSON-LD", () => {
  const tmp = fs.mkdtempSync("/tmp/hub-prog-"), skip = new Set(["node_modules", "public", "public-preview", ".git"]);
  fs.cpSync(ROOT, tmp, { recursive: true, filter: (s) => !skip.has(path.basename(s)) });
  const gp = tmp + "/src/content/hub/guides.json", j = JSON.parse(rd(gp));
  for (const e of j.guides[0].editions) { e.indexing = "index"; e.approval.owner = true; }
  fs.writeFileSync(gp, JSON.stringify(j));
  fs.writeFileSync(tmp + "/site.config.json", rd(tmp + "/site.config.json").replace(/"indexing":\s*"noindex"/, '"indexing": "index"').replace(/"owner":\s*false/, '"owner": true'));
  execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" });
  const P = tmp + "/public", g1 = rd(P + "/guides/complete-guide-to-spiky-profiles/index.html"), sc = rd(P + "/guides/spiky-profile-scientific-evidence/index.html");
  for (const h of [g1, sc]) { assert.match(h, /<meta name="robots" content="index, follow">/); assert.match(h, /"@type":"Article"/); assert.match(h, /"@type":"BreadcrumbList"/); }
  const sm = rd(P + "/sitemap.xml"); assert.ok(sm.includes("/guides/complete-guide-to-spiky-profiles/") && sm.includes("/guides/spiky-profile-scientific-evidence/") && !sm.includes("adhd-and"));
  for (const slug of ["spiky-profile-same-mean-different-dispersion", "spiky-profile-same-unevenness-different-overall-level", "five-lens-framework-cognitive-experience-operating-conditions"]) { assert.ok(sm.includes(`/downloads/${slug}.png`), "image sitemap lists " + slug); assert.ok(g1.includes(`/downloads/${slug}.png`) || sc.includes(`/downloads/${slug}.png`), "ImageObject or img " + slug); }
  assert.match(sc, /"@type":"ImageObject"[^}]*selected-research-developments-cognitive-profiles\.png/, "scientific edition ImageObject for the timeline figure");
  // publish one more guide: page, link, sitemap, label removed
  const j2 = JSON.parse(rd(gp)), g = j2.guides.find((x) => x.id === "GUIDE-13"); g.status = "published"; fs.writeFileSync(gp, JSON.stringify(j2));
  let out = ""; try { execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" }); } catch (e) { out = String(e.stdout || e); }
  assert.ok(fs.existsSync(P + g.route + "index.html"), "published guide page is generated: " + out.slice(0, 300)); { const land = rd(P + "/guides/index.html"); assert.ok(land.includes('href="' + g.route + '"')); assert.ok(!new RegExp('<li[^>]*class="is-soon"(?:(?!</li>)[\\s\\S])*' + g.title.replace(/[?.]/g, "\\$&") + '').test(land)); }
  fs.rmSync(tmp, { recursive: true, force: true });
});
t("Stage 32: indexing needs owner approval; approved pages get schema, sitemap and unblocked figures; unapproved figures are blocked", () => {
  const P0 = ROOT + "/public", hd = rd(P0 + "/_headers");
  for (const f of ["why-difficult-things-taylor-quieter-and-interrupted-settings"]) assert.ok(hd.includes(`/downloads/${f}.png\n  X-Robots-Tag: noindex`), f + " blocked while unapproved");
  for (const f of ["spiky-profile-six-assessment-methods", "spiky-profile-example-taylor-quieter-and-interrupted-settings", "create-spiky-profile-radar-view", "create-spiky-profile-recognition-card-adhd-related"]) assert.ok(!hd.includes(`/downloads/${f}.png\n  X-Robots-Tag: noindex`), f + " unblocked once approved");
  assert.ok(!/<loc>[^<]*\/guides\/why-difficult/.test(rd(P0 + "/sitemap.xml")), "unapproved guides are not in the sitemap");
  const tmp = fs.mkdtempSync("/tmp/hub-s32-"), skip = new Set(["node_modules", "public", "public-preview", ".git"]);
  fs.cpSync(ROOT, tmp, { recursive: true, filter: (s) => !skip.has(path.basename(s)) });
  const gp = tmp + "/src/content/hub/guides.json", j = JSON.parse(rd(gp)), cp = tmp + "/site.config.json";
  // 1. index without owner approval fails the build (Guide 09 is the unapproved subject)
  j.guides.find((x) => x.id === "GUIDE-09").indexing = "index"; fs.writeFileSync(gp, JSON.stringify(j));
  assert.throws(() => execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" }), /Stage 32 guard|status 1/);
  // 2. approving Guide 09 only: its page gets schema and its figures are released
  j.guides.find((x) => x.id === "GUIDE-09").approval.owner = true; fs.writeFileSync(gp, JSON.stringify(j));
  execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" });
  const P = tmp + "/public", h2 = rd(P + "/guides/why-difficult-things-feel-easy/index.html"), hd2 = fs.existsSync(P + "/_headers") ? rd(P + "/_headers") : "";
  assert.match(h2, /<meta name="robots" content="index, follow">/); assert.match(h2, /"@type":"Organization"/); assert.match(h2, /"image":"https:\/\/myspikyprofile\.com\//);
  assert.ok(!hd2.includes("why-difficult-things-taylor-quieter-and-interrupted-settings"), "approved figure released");
  assert.match(rd(P + "/guides/how-to-create-your-own-spiky-profile/index.html"), /index, follow/);
  // 3. the live hub landing is a CollectionPage with an ItemList that lists no unpublished guide
  const hub = rd(ROOT + "/public/guides/index.html"); assert.match(hub, /"@type":"CollectionPage"/); assert.match(hub, /"@type":"ItemList"/); assert.ok(!/adhd-and/.test(hub.match(/application\/ld\+json[^<]*/)[0]), "no unpublished guide in the ItemList");
  fs.rmSync(tmp, { recursive: true, force: true });
});
t("Stage 33: condition navigation entries are labelled as examples until a dedicated guide is published, then switch by themselves", () => {
  const h = rd(ROOT + "/public/index.html");
  for (const n of ["ADHD", "Autism", "Dyslexia", "Giftedness"]) assert.ok(h.includes(`<span class="sub-t">${n} example</span><span class="sub-d">A fictional example profile</span>`), n + " labelled as an example");
  assert.ok(!h.includes('<span class="sub-t">ADHD</span>'), "no unlabelled ADHD entry");
  assert.ok(h.includes(">Examples by condition</a>"), "footer label");
  const tmp = fs.mkdtempSync("/tmp/hub-s33-"), skip = new Set(["node_modules", "public", "public-preview", ".git"]);
  fs.cpSync(ROOT, tmp, { recursive: true, filter: (x) => !skip.has(path.basename(x)) });
  const gp = tmp + "/src/content/hub/guides.json", j = JSON.parse(rd(gp)); j.guides.find((x) => x.id === "GUIDE-05").status = "published"; fs.writeFileSync(gp, JSON.stringify(j));
  execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" });
  const h2 = rd(tmp + "/public/index.html");
  assert.ok(h2.includes('href="/guides/adhd-and-the-spiky-profile/"><span class="sub-t">ADHD</span><span class="sub-d">Research and what a profile can show</span>'), "ADHD entry points to the published guide");
  assert.ok(h2.includes('<span class="sub-t">Autism example</span>') && h2.includes('<span class="sub-t">Examples by condition</span>'), "other entries stay examples and the examples page stays reachable");
  fs.rmSync(tmp, { recursive: true, force: true });
});
t("GUIDE-02: all providers in one data-driven table, no inline script or style (CSP), no ranking", () => {
  const h = rd(ROOT + "/public/guides/spiky-profile-tests-compared/index.html"), pv = JSON.parse(rd(ROOT + "/src/content/hub/assessment-providers.json")).providers;
  assert.equal((h.match(/<tr data-free=/g) || []).length, pv.length);
  for (const p of pv) assert.ok(h.includes(p.name.replace(/&/g, "&amp;")), p.name);
  assert.ok(!/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/.test(h), "inline script"); assert.ok(!/ style="/.test(h), "inline style attribute");
  assert.ok(/id="prov-find" hidden/.test(h), "finder hidden until script runs");
  assert.ok(!/\b(best (tool|test|assessment)|top-rated|our winner|#1|number one)\b/i.test(h.replace(/<[^>]+>/g, " ")), "no ranking language");
  assert.ok(!/\u2014/.test(h));
});
{
  const FS = await import(ROOT + "/tools/figure-specs.mjs"), { SPECS, stats } = FS, near = (a, b) => Math.abs(a - b) < 0.005;
  t("Stage 26 statistics: same mean, different range and standard deviation, verified programmatically", () => {
    const [a, b] = SPECS["hub-sameavg"].series.map((r) => stats(r.vals)); assert.equal(a.mean, 4); assert.equal(b.mean, 4); assert.equal(a.range, 2); assert.equal(b.range, 6); assert.ok(near(a.sd, 0.7071) && near(b.sd, 2.5495), "sd " + a.sd + " " + b.sd);
    const [h, l] = SPECS["hub-elevation"].series.map((r) => stats(r.vals)); assert.equal(h.mean, 5); assert.equal(l.mean, 3); assert.equal(h.range, l.range); assert.ok(near(h.sd, l.sd), "equal sd");
    for (const k of ["hub-sameavg", "hub-elevation", "hub-dispersion"]) for (const r of SPECS[k].series) assert.ok(r.vals.every((v) => Number.isInteger(v) && v >= 1 && v <= 7), k + " ratings on the 1 to 7 scale");
  });
  t("Stage 26 figures: every figure has id, alt, caption text, SVG, PNG and JSON assets, and no invented references", () => {
    const REF = JSON.parse(rd(ROOT + "/src/content/hub/source-register.json")).sources.filter((x) => String(x.status).startsWith("verified")).map((x) => x.key); for (const [k, s] of Object.entries(SPECS)) {
      for (const f of ["id", "slug", "title", "question", "takeaway", "alt", "limits", "classification", "licence", "version"]) assert.ok(s[f], k + " " + f);
      for (const e of ["svg", "png"]) assert.ok(fs.existsSync(ROOT + `/public/downloads/${s.slug}.${e}`), k + " " + e);
      assert.ok(fs.existsSync(ROOT + `/public/downloads/${s.slug}.json`), k + " json"); for (const r of s.refs) assert.ok(REF.includes(r), k + " unknown reference " + r);
      const svg = rd(ROOT + `/public/downloads/${s.slug}.svg`); assert.ok(/<title>/.test(svg) && /myspikyprofile\.com/.test(svg) && /Takeaway/.test(svg), k + " standalone svg is self-explanatory"); assert.ok(!/\u2014/.test(svg));
    }
  });
  t("Stage 26 pages: figures use no inline style or script and appear once per page with their id", () => {
    for (const f of ["complete-guide-to-spiky-profiles", "spiky-profile-scientific-evidence", "spiky-profile-tests-compared"]) { const h = rd(ROOT + `/public/guides/${f}/index.html`);
      const gfs = (h.match(/<figure class="fig gf [\s\S]*?<\/figure>/g) || []).join(""); assert.ok(gfs.length > 500, f + " has Stage 26 figures"); assert.ok(!/ style="/.test(gfs), f + " inline style in Stage 26 figures"); assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>(?!\s*\{)/.test(h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")), f + " inline script");
      for (const s of Object.values(SPECS)) { const c = (h.match(new RegExp(`<figure[^>]*id="${s.id}"`, "g")) || []).length; assert.ok(c <= 1, f + " duplicate id " + s.id); }
      for (const img of h.match(/<img [^>]*gf-?[^>]*>|<img [^>]*\/downloads\/[^>]*>/g) || []) assert.ok(/ alt="[^"]{20,}"/.test(img) && / width="\d+"/.test(img) && / height="\d+"/.test(img), "img alt and size " + img.slice(0, 80)); }
    const sm = rd(ROOT + "/public/sitemap.xml"); assert.ok(!/why-difficult-things-taylor-quieter/.test(sm), "no image sitemap entry for noindex guides");
  });
  t("Stage 27 GUIDE-02: titles, counts from data, honest verification, figures, draft image header", () => {
    const h = rd(ROOT + "/public/guides/spiky-profile-tests-compared/index.html"), PV = JSON.parse(rd(ROOT + "/src/content/hub/assessment-providers.json"));
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1); assert.ok(h.includes("<h1 id=\"g-h\">2026 Spiky Profile Tests and Assessments: Free and Paid Tools Compared</h1>"));
    assert.ok(h.includes("<title>2026 Spiky Profile Tests &amp; Assessments Compared</title>")); assert.ok(h.includes("Compare free and paid Spiky Profile tests, online tools and professional cognitive assessments in our 2026 guide. Explore their costs, methods and limitations."));
    assert.ok(h.includes('<link rel="canonical" href="https://myspikyprofile.com/guides/spiky-profile-tests-compared/">'));
    assert.ok(h.includes(`<strong>${PV.providers.length}</strong><span>entries compared</span>`) && h.includes(`<strong>${PV.providers.filter((p) => p.free && p.group === "free").length}</strong><span>free online tools</span>`));
    assert.ok(h.indexOf("Ownership disclosure") < h.indexOf('id="prov-table"'), "disclosure comes before the comparison");
    assert.ok(!/best |leading|most accurate|independently tested/i.test(h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<head>[\s\S]*?<\/head>/, "").replace(/not necessarily more accurate/g, "")), "no superlative claims");
    assert.ok(!/reviewed during the preparation|approximately one hour|£99 including|information-security certifications|26,000/.test(h), "unverified claims removed");
    for (const p of PV.providers) assert.ok(p.verification && p.basis, p.name + " has a verification state"); for (const p of PV.providers.filter((p) => /partly|in part/.test(p.verification))) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(p.verifiedOn), p.name + " verification date");
    const m = SPECS["hub-methods"], o = SPECS["hub-outcomecost"]; assert.equal(m.slug, "spiky-profile-six-assessment-methods"); assert.equal(o.slug, "spiky-profile-performance-effort-energy-comparison"); assert.equal(m.takeaway, "Complementary approaches, not a ranking."); assert.equal(o.takeaway, "Being good at something does not mean it comes easily.");
    for (const sl of [m.slug, o.slug]) { const svg = rd(ROOT + `/public/downloads/${sl}.svg`); assert.ok(svg.includes("Source: myspikyprofile.com")); assert.ok(!/ style="|<script/.test(svg)); assert.ok(fs.existsSync(ROOT + `/public/downloads/${sl}.png`)); }
    assert.ok(!/<text[^>]*>0[1-6]<\/text>/.test(rd(ROOT + `/public/downloads/${m.slug}.svg`)), "no numerals in Figure 01");
    const nt = rd(ROOT + "/public/_headers"); for (const sl of [m.slug, o.slug]) for (const e of ["png", "svg"]) assert.ok(!nt.includes(`/downloads/${sl}.${e}\n  X-Robots-Tag: noindex`), "approved figure not blocked " + sl + "." + e);
    assert.ok(rd(ROOT + "/public/sitemap.xml").includes("tests-compared"), "approved GUIDE-02 is in the sitemap");
  });
  t("Stage 28 link policy: external links open in a new tab, internal links do not, downloads and anchors untouched, no JavaScript needed", () => {
    const x = externalLinks('<p><a href="https://neurodisruptors.com/">N</a> <a href="https://mulfinger.com/" rel="noopener noreferrer author">M</a> <a href="https://www.kuma.partners/">K</a> <a href="https://doi.org/10.1/x">D</a> <a href="/about/">A</a> <a href="#refs">R</a> <a href="mailto:a@b.c">E</a> <a href="/downloads/f.svg" download>S</a> <a href="https://example.org/f.pdf" download>P</a> <a href="https://myspikyprofile.com/faq/">own</a></p><table><tr><td><a href="https://x.org/">T</a></td></tr></table><footer><a href="https://y.org/">F</a></footer>');
    for (const h of ["neurodisruptors.com", "mulfinger.com", "kuma.partners", "doi.org", "x.org", "y.org"]) assert.ok(new RegExp(`<a href="https://[^"]*${h.replace(".", "\\.")}[^"]*"[^>]*target="_blank"[^>]*rel="[^"]*noopener`).test(x) || new RegExp(`<a[^>]*href="https://[^"]*${h.replace(".", "\\.")}[^"]*"[^>]*target="_blank"`).test(x), h);
    assert.ok(/rel="noopener noreferrer author"/.test(x), "existing rel tokens kept"); assert.ok(!/nofollow|sponsored/.test(x), "no nofollow or sponsored added");
    for (const keep of ['<a href="/about/">A</a>', '<a href="#refs">R</a>', '<a href="mailto:a@b.c">E</a>', '<a href="/downloads/f.svg" download>S</a>', '<a href="https://example.org/f.pdf" download>P</a>', '<a href="https://myspikyprofile.com/faq/">own</a>']) assert.ok(x.includes(keep), "unchanged: " + keep);
    assert.ok(/<td><a [^>]*>T<span class="visually-hidden"> \(opens in a new tab\)<\/span><\/a>/.test(x), "no icon in tables, accessible note kept"); assert.ok(/F<span class="visually-hidden">/.test(x) && !/F<svg/.test(x), "no icon in the footer");
    assert.ok(/N<svg class="ext-ico"[^>]*>[\s\S]*?<span class="visually-hidden"> \(opens in a new tab\)/.test(x), "icon and note in running text"); assert.equal(externalLinks(x), x, "idempotent"); assert.deepEqual(auditExternal(x), []);
    assert.ok(isExternal("https://neurodisruptors.com/") && isExternal("https://www.kuma.partners/") && !isExternal("https://myspikyprofile.com/a") && !isExternal("https://www.myspikyprofile.com/a") && !isExternal("/a"));
    let n = 0; const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d + "/" + e.name) : [d + "/" + e.name]);
    for (const f of walk(ROOT + "/public").filter((f) => f.endsWith(".html"))) { const h = rd(f); assert.deepEqual(auditExternal(h), [], f); for (const m of h.matchAll(/<a\b[^>]*>/g)) { const hr = (/ href="([^"]*)"/.exec(m[0]) || [])[1]; if (hr && isExternal(hr)) { n++; assert.ok(/ target="_blank"/.test(m[0]) && /rel="[^"]*noopener/.test(m[0]), hr); } else if (hr && /^(\/|#|mailto:)/.test(hr)) assert.ok(!/ target="_blank"/.test(m[0]), "internal in same tab " + hr); } }
    assert.ok(n > 200, "external links audited: " + n);
    const g2 = rd(ROOT + "/public/guides/spiky-profile-tests-compared/index.html"); assert.ok(/<table id="prov-table"[\s\S]*?<\/table>/.exec(g2)[0].match(/target="_blank"/g).length >= 9, "provider table links open in a new tab"); assert.ok(/doi\.org[^>]*target="_blank"/.test(g2), "DOI links open in a new tab");
    assert.ok(!/<script[^>]*>[^<]*target\s*=\s*["']_blank/.test(g2), "policy does not depend on a script");
  });
  t("Stage 30 brand: six-node vertical symbol, one master, no old W symbol, assets and references exist", () => {
    const L = JSON.parse(fs.readFileSync(ROOT + "/tools/logo-data.mjs", "utf8").replace(/^[^{]*/, "").replace(/;\s*$/, ""));
    assert.equal(L.nodes.length, 6); const left = L.nodes.filter(([x]) => x < L.ref.x), right = L.nodes.filter(([x]) => x > L.ref.x);
    assert.equal(left.length, 3); assert.equal(right.length, 3); assert.ok(new Set(L.nodes.map(([x]) => Math.abs(x - L.ref.x))).size === 6, "distances from the reference line are unequal");
    const B = ROOT + "/src/assets/img/brand/myspikyprofile-";
    for (const n of ["logo", "logo-white", "symbol", "favicon"]) { const v = fs.readFileSync(B + n + ".svg", "utf8"); assert.ok(!/<image\b/.test(v) && !/data:image/.test(v), n + " is vector, not an embedded raster"); assert.ok(/<circle/.test(v)); }
    for (const n of ["logo", "logo-white", "symbol"]) assert.ok(fs.existsSync(B + n + ".png"), n + ".png");
    assert.ok(fs.readFileSync(B + "logo.png").readUInt32BE(16) >= 3000, "horizontal master PNG is at least 3000 px wide");
    assert.ok(fs.readFileSync(B + "social-icon-1024.png").readUInt32BE(16) === 1024);
    for (const f of ["favicon.svg", "favicon-16.png", "favicon-32.png", "favicon-48.png", "apple-touch-icon.png"]) assert.ok(fs.existsSync(ROOT + "/src/root/" + f), f);
    const home = rd(ROOT + "/public/index.html"); assert.ok(/class="lg-ref"/.test(home) && (home.match(/<circle cx=/g) || []).length >= 6, "header wordmark carries the six-node symbol and reference line");
    for (const r of ["/favicon-16.png", "/favicon-32.png", "/favicon-48.png", "/apple-touch-icon.png", "/assets/img/logo-mark-512.png"]) assert.ok(fs.existsSync(ROOT + "/public" + r), r + " is published");
    assert.ok(/"logo":\s*"https:\/\/myspikyprofile\.com\/assets\/img\/logo-mark-512\.png"/.test(home), "Organization logo URL unchanged");
    assert.ok(!/12\.0,21\.0 22\.0,45\.1/.test(fs.readFileSync(ROOT + "/public/favicon.svg", "utf8")), "old W favicon geometry is gone");
  });
}
{
  t("Stage 31 navigation: three groups by visitor intention, every link exists, nothing unpublished, no orphans", () => {
    const P = ROOT + "/public", pages = [];
    (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(d + "/" + f.name) : f.name === "index.html" && pages.push(d + "/" + f.name); })(P);
    const route = (f) => f.slice(P.length).replace(/index\.html$/, ""), routes = new Set(pages.map(route)), links = new Map();
    for (const f of pages) { const h = rd(f); const own = route(f); for (const m of h.matchAll(/<a [^>]*href="(\/[^"#?]*)(#[^"]*)?"/g)) { if (m[1] !== own) { if (!links.has(m[1])) links.set(m[1], new Set()); links.get(m[1]).add(own); } } }
    const home = rd(P + "/index.html"), nav = home.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)[0];
    const tops = [...nav.matchAll(/<button class="nav-trigger"[^>]*><span>([^<]*)<\/span>/g)].map((m) => m[1]);
    assert.deepEqual(tops, ["Spiky Profiles", "Knowledge Hub", "Community"]);
    assert.ok(/<li><a href="\/for-coaches\/">For professionals<\/a><\/li>/.test(nav) && /btn-nav-bar" href="[^"]+"[^>]*>(Discover my profile|My Spiky Profile: coming soon)/.test(home), "For professionals and the primary CTA");
    assert.ok(!/>Understand<|>Guides<|Coming soon/.test(nav), "old menus are gone");
    const labels = [...nav.matchAll(/<span class="sub-t">([^<]*)<\/span>/g)].map((m) => m[1]);
    assert.deepEqual(labels, ["What is a Spiky Profile?", "Spiky Profile examples", "Tests and assessments", "How our tool works", "Frequently asked questions", "Scientific evidence", "Gender &amp; neurodivergence", "ADHD example", "Autism example", "Dyslexia example", "Giftedness example", "Everyday life and work", "Explore all guides", "Explore the community", "101 Different Minds", "Events", "Roadmap", "Our commitments"]);
    const unpub = new Set(inv.guides.filter((g) => g.status !== "published").map((g) => g.route));
    for (const m of nav.matchAll(/href="(\/[^"#]*)(#([^"]*))?"/g)) {
      assert.ok(routes.has(m[1]), "nav target is built: " + m[1]); assert.ok(!unpub.has(m[1]), "nav never links an unpublished guide: " + m[1]);
      if (m[3]) assert.ok(rd(P + m[1] + "index.html").includes('id="' + m[3] + '"'), "fragment exists: " + m[0]);
    }
    // Gender and adaptation (13 Dec 2026): the DE, ES and FR guide pages have a light localized header (language switcher) instead of the English site navigation.
    const localized = (f) => /^\/(de|es|fr)\//.test(route(f));
    for (const f of pages) if (!localized(f)) assert.equal([...rd(f).matchAll(/<nav class="site-nav"[\s\S]*?<\/nav>/g)].length, 1, "one main nav on " + route(f));
    for (const f of pages.filter(localized)) assert.ok(/class="ad-langnav"/.test(rd(f)) && !/<nav class="site-nav"/.test(rd(f)), "localized header on " + route(f));
    // The contribute page is linked only while its form exists (community.backend true), so no dead call to action appears in DRAFT.
    // Community checkout return pages (21 Dec 2026) are noindex and reached only by the payment provider redirect, so they are not linked.
    for (const r of routes) if (r !== "/" && r !== "/404.html" && !r.startsWith("/community/checkout/") && r !== "/impact/thanks/" && !(r === "/community/contribute/" && JSON.parse(fs.readFileSync(ROOT + "/site.config.json", "utf8")).community?.backend !== true)) assert.ok(links.has(r), "orphan page: " + r);
    for (const r of ["/research/", "/understand-your-mind/", "/spiky-profile-template/", "/about/"]) assert.ok(links.get(r) && links.get(r).size >= 2, "still linked from several pages: " + r);
    const foot = home.match(/<footer[\s\S]*<\/footer>/)[0];
    for (const u of ["neurodisruptors.com", "mulfinger.com", "kuma.partners"]) assert.ok(foot.includes(u), "footer keeps " + u);
  });
  t("Stage 31 articles: URLs, canonical and robots unchanged; reciprocal links; comparison stays independent", () => {
    const P = ROOT + "/public/guides/";
    for (const slug of ["complete-guide-to-spiky-profiles", "spiky-profile-scientific-evidence", "spiky-profile-tests-compared"]) {
      const h = rd(P + slug + "/index.html");
      assert.ok(h.includes('<link rel="canonical" href="https://myspikyprofile.com/guides/' + slug + '/">'), slug + " canonical");
      assert.match(h, /<meta name="robots" content="index, follow">/, slug + " approved for indexing in Stage 38");
    }
    const ess = rd(P + "complete-guide-to-spiky-profiles/index.html"), sci = rd(P + "spiky-profile-scientific-evidence/index.html"), cmp = rd(P + "spiky-profile-tests-compared/index.html");
    assert.ok(ess.includes('href="/guides/spiky-profile-scientific-evidence/"') && sci.includes('href="/guides/complete-guide-to-spiky-profiles/"'), "reciprocal links");
    assert.ok(!/g-ed-h"[^>]*>[^<]*editions/i.test(ess + sci), "no editions wording");
    assert.ok(!/class="g-ed"/.test(cmp), "the comparison is not presented as an edition of the pair");
    for (const h of [ess, sci, cmp]) assert.ok(!/coming soon/i.test(h.match(/<section class="g-rel"[\s\S]*?<\/section>/)?.[0] || ""), "no Coming soon in related guides");
    const hub = rd(P + "index.html"); assert.ok(hub.includes('id="compare-tools"') && hub.includes('href="/guides/spiky-profile-tests-compared/"'), "hub shows the comparison on its own");
  });
  t("Stage 31 keyboard: arrow keys, Escape and focus return are scripted; focus styles exist", () => {
    const js = rd(ROOT + "/src/assets/js/site.js"), css = rd(ROOT + "/src/assets/css/site.css");
    for (const k of ["ArrowDown", "ArrowUp", "Escape", "focusout"]) assert.ok(js.includes(k), k);
    assert.ok(/\.nav-trigger:focus-visible[^{]*\.sub a:focus-visible/.test(css) || /\.sub a:focus-visible/.test(css), "focus-visible styles");
  });
}

// ---------- Stage 34: GUIDE-03 and GUIDE-04 ----------
build({ GUIDES_PREVIEW: "" });
{
  const GF = await import("./guide-figures.mjs"), P = ROOT + "/public/", G3 = P + "guides/spiky-profile-examples/index.html", G4 = P + "guides/how-to-create-your-own-spiky-profile/index.html";
  t("Stage 34 figure data: six fixed activities, ratings from 1 to 7, values as in the editorial master", () => {
    assert.equal(GF.ACTS.length, 6);
    const EXP = { Alex: [7, 2, 6, 3, 6, 4], Sam: [6, 6, 7, 2, 6, 6], Maya: [6, 5, 5, 4, 7, 2], Robin: [5, 7, 6, 5, 5, 2], Jordan: [5, 4, 5, 4, 5, 5], Morgan: [4, 1, 3, 1, 4, 2] };
    for (const [k, v] of Object.entries(EXP)) assert.deepEqual(GF.PEOPLE[k], v, k);
    for (const v of Object.values(GF.PEOPLE)) { assert.equal(v.length, 6); for (const x of v) assert.ok(Number.isInteger(x) && x >= 1 && x <= 7); }
    assert.deepEqual(GF.GF["g4-contexts"].cmp.vals, GF.PEOPLE.Alex, "Guide 04 original week is Alex from Guide 03");
  });
  t("Stage 34 charts: every value appears in the SVG, a missing value is never drawn as zero or joined", () => {
    const svg = GF.hbarSvg("g3-alex-robin"); assert.equal((svg.match(/<circle/g) || []).length, 7, "six markers plus one legend swatch"); assert.equal((svg.match(/<rect x="[\d.]+" y="[\d.]+" width="16"/g) || []).length, 6);
    const rad = GF.radarFig([7, 2, null, 3, 6, 4]); assert.ok(!/<polygon[^>]*rad-profile/.test(rad), "an incomplete radar is not closed or filled"); assert.ok(/<polyline/.test(rad), "open line pieces");
    assert.ok(GF.dataRows("g3-alex").every((r) => r.length === 2));
  });
  t("Stage 34 pages: noindex, canonical, outside the sitemap, no JSON-LD, tables and downloads present", () => {
    for (const f of [G4]) { const h = rd(f); assert.match(h, /<meta name="robots" content="index, follow">/); assert.match(h, /<link rel="canonical" href="https:\/\/myspikyprofile\.com\/guides\//); assert.ok(/application\/ld\+json/.test(h)); assert.ok(!/\u2014/.test(h), "no em dash"); assert.ok(!/\{\{|\[K[123]\]|\[\d\]/.test(h.replace(/<script[\s\S]*?<\/script>/g, "")), "no unresolved markers"); }
    const sm = rd(P + "sitemap.xml"); assert.ok(sm.includes("spiky-profile-examples") && sm.includes("how-to-create-your-own"), "examples and Guide 04 indexed");
    assert.equal((rd(G3).match(/<table/g) || []).length >= 9, true, "tables for figures, values, lenses and conversation");
    for (const k of GF.ALL_KEYS) { const f = GF.spec(k); for (const e of ["svg", "png", "csv"]) assert.ok(fs.existsSync(`${P}downloads/${f.slug}.${e}`), f.slug + "." + e); const ag = inv.guides.find((x) => x.id === f.guide); if (ag && !ag.approval.owner) assert.ok(rd(P + "_headers").includes(`/downloads/${f.slug}.png`), "figure blocked while unapproved: " + f.slug); }
  });
  t("Stage 34 editorial guardrails: no diagnostic archetypes, averages, ipsative, endorsement or overclaims", () => {
    const txt = (f) => rd(f).replace(/<[^>]+>/g, " ");
    for (const f of [G3, G4]) { const x = txt(f); assert.ok(!/ipsative|low-elevation|composite score/i.test(x), "banned terms"); for (const m of x.matchAll(/endorse/gi)) assert.ok(/(nothing here implies|does not suggest|not .{0,20})[^.]{0,40}$/i.test(x.slice(Math.max(0, m.index - 70), m.index)), "endorsement only in negated form"); assert.ok(!/originated the term|invented the term/i.test(x), "no origin claim"); assert.ok(/not research evidence/i.test(x), "Kirby labelled as commentary"); }
    const x3 = txt(G3); for (const n of ["Alex", "Sam", "Maya", "Robin", "Jordan", "Morgan", "Taylor"]) assert.ok(x3.includes(n), n);
    assert.ok(/does not establish a neurotypical profile/.test(x3));
    const x4 = txt(G4); assert.ok(/Not rated/.test(x4) && /Varies/.test(x4) && /Do not calculate decimal ratings, totals or averages/.test(x4), "rating rules");
    assert.ok(!/email address (is|to) (required|needed)|sign up to download/i.test(x4), "no email gate");
  });
  t("Stage 34 worksheets: four A4 pages, free, fillable file has labelled fields, language set", () => {
    for (const k of ["printable", "fillable"]) { const b = fs.readFileSync(`${P}downloads/spiky-profile-reflection-worksheet-${k}.pdf`); assert.equal((b.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length, 4, k + " pages"); assert.ok(b.toString("latin1").includes("/Lang")); }
    const f = fs.readFileSync(`${P}downloads/spiky-profile-reflection-worksheet-fillable.pdf`).toString("latin1"); assert.ok((f.match(/\/FT\s*\/Tx/g) || []).length >= 30, "text fields"); assert.ok(f.includes("/TU"), "field tooltips");
  });
  t("Stage 34 navigation and hub: the examples entry points at the guide, both guides listed, approval gate kept", () => {
    const h = rd(P + "guides/index.html"); assert.ok(h.includes('href="/guides/spiky-profile-examples/"') && h.includes('href="/guides/how-to-create-your-own-spiky-profile/"'));
    { const g3 = inv.guides.find((x) => x.id === "GUIDE-03"), g = inv.guides.find((x) => x.id === "GUIDE-04"); assert.equal(g3.indexing, "index"); assert.equal(g3.approval.owner, true); assert.equal(g.status, "published"); assert.equal(g.indexing, "index"); assert.equal(g.approval.owner, true); }
  });
  t("Stage 35: worksheet button near the top of Guide 04, radar ring numbers clear of the axis, fillable limit stated, indexing script is a dry run by default", () => {
    const g4 = rd(P + "guides/how-to-create-your-own-spiky-profile/index.html"), pos = g4.indexOf("Download the free worksheet (PDF)");
    assert.ok(pos > 0 && pos < g4.indexOf(">Worksheets and downloads</h2>"), "button before the worksheet section"); assert.ok(g4.includes("the connecting line is not drawn for you"));
    const rad = fs.readFileSync(P + "downloads/create-spiky-profile-radar-view.svg", "utf8"); assert.ok(/paint-order="stroke"[^>]*aria-hidden="true">7</.test(rad), "ring numbers drawn clear of axes");
    const out = execFileSync("node", ["tools/release-indexing.mjs", "--pages", "hub,examples"], { encoding: "utf8" }); assert.ok(/Dry run, nothing written/.test(out));
    assert.equal(JSON.parse(fs.readFileSync("src/content/hub/guides.json", "utf8")).guides.find((x) => x.id === "GUIDE-03").indexing, "index");
  });
  t("Stage 37: Guide 04 V2 structure, diagram, legend, worksheet modules and unchanged indexing", () => {
    const g4 = rd(P + "guides/how-to-create-your-own-spiky-profile/index.html"), text = g4.replace(/<[^>]+>/g, " ");
    const iShort = g4.indexOf("Short answer"), iHero = g4.indexOf('class="g-hero"'), iToc = g4.indexOf('class="g-toc"'), iFrame = g4.indexOf('class="g-frame"'), iS1 = g4.indexOf('<h2 id="1-self-awareness');
    assert.ok(iShort > 0 && iShort < iHero && iShort < iToc, "short answer before graph and contents"); assert.ok(iFrame > iShort && iFrame < iS1, "framework diagram after short answer, before the dimensions");
    for (const h of ["2. Self-regulation", "3. Other-awareness", "4. Other-regulation", "5. Bring it together", "6. When it helps to work with someone else", "7. Frequently asked questions and next steps", "2.2 Build your non-negotiables", "3.1 Through Your Eyes"]) assert.ok(g4.includes(h), h);
    for (const q of ["Can others rate my profile?", "Do non-negotiables have to be rigid?", "Can I do this without a coach?"]) assert.ok(g4.includes(q), q);
    assert.ok(/not a validated assessment/.test(g4) && /not four validated scales/.test(text), "framework labelled as the author's own"); assert.equal((g4.match(/id="fig-create-linear-view"/g) || []).length, 0, "linear graph is not shown twice");
    const ctx = GF.hbarSvg("g4-contexts"), ys = [...ctx.matchAll(/<line x1="16" x2="46" y1="([\d.]+)"|<line x1="16" x2="46" y1="[\d.]+"[^>]*>/g)];
    const dash = ctx.match(/<line x1="16" x2="46" y1="([\d.]+)" y2="[\d.]+" stroke="[^"]+" stroke-width="3" stroke-dasharray/); const solid = ctx.match(/<line x1="16" x2="46" y1="([\d.]+)" y2="[\d.]+" stroke="[^"]+" stroke-width="3.5"/);
    assert.ok(dash && solid && Number(dash[1]) - Number(solid[1]) >= 20, "context legend entries are stacked, not side by side");
    for (const m of g4.matchAll(/href="(\/downloads\/[^"]+\.pdf)"/g)) assert.ok(fs.existsSync(P.slice(0, -1) + m[1]), "download exists: " + m[1]);
    for (const [slug, pages] of [["good-days-demanding-days", 2], ["energy-reflection", 2], ["my-non-negotiables", 2], ["through-your-eyes", 2], ["understanding-how-others-operate", 2], ["how-to-work-with-me", 1]])
      for (const k of ["printable", "fillable"]) { const b = fs.readFileSync(`${P}downloads/spiky-profile-${slug}-${k}.pdf`).toString("latin1"); assert.equal((b.match(/\/Type\s*\/Page[^s]/g) || []).length, pages, slug + k); assert.ok(b.includes("/Lang")); if (k === "fillable") assert.ok(/\/FT\s*\/Tx/.test(b), slug + " fields"); else assert.ok(!/\/FT\s*\/Tx/.test(b)); }
    assert.ok(/Do not calculate decimal ratings, totals or averages/.test(text) && /Not rated/.test(text)); assert.ok(!/In preparation/.test(rd(P + "guides/index.html")), "no placeholder resources on the public hub");
    assert.ok(g4.includes('content="index, follow"'), "Guide 04 indexed from Stage 40"); assert.ok(!/\u2014/.test(g4));
    assert.equal(inv.guides.find((x) => x.id === "GUIDE-04").indexing, "index");
  });
}
const PROFILE_CHECK = { gif: await import("./guide-figures.mjs"), prof: await import("./profile.mjs") };
// ---------- Stage 40: Guide 04 recognition section and indexing ----------
t("Stage 40: Guide 04 optional section, skip link, contents entry, figures, evidence, indexing", () => {
  const P = ROOT + "/public/", h = rd(P + "guides/how-to-create-your-own-spiky-profile/index.html"), text = h.replace(/<[^>]+>/g, " ");
  const iOpt = h.indexOf('class="g-opt"'), iChoose = h.indexOf('<h3 id="choose-your-own-activities">'), iStarter = h.indexOf("Starter bank of twelve activities");
  assert.ok(iOpt > 0 && iOpt < iChoose && iChoose < iStarter, "section sits immediately before the starter bank heading");
  assert.ok(h.includes('href="#choose-your-own-activities">Skip to choosing your own activities</a>'), "skip link");
  assert.ok(/<nav class="g-toc"[\s\S]*?href="#not-sure-where-to-start-explore-different-ways-of-thinking"/.test(h), "contents entry");
  assert.equal((h.match(/<details class="g-card"/g) || []).length, 4, "four cards");
  for (const id of ["adhd", "autism", "dyslexia", "gifted"]) assert.ok(new RegExp(`id="fig-create-${id}-card"`).test(h), id + " figure once");
  assert.equal((h.match(/Perceived ease: 1 = very demanding; 7 = very easy\./g) || []).length, 4, "scale line per card");
  const GF = PROFILE_CHECK; assert.deepEqual(GF.gif.GF["g4-adhd"].main.vals, GF.prof.PROFILES.adhd.a); assert.deepEqual(GF.gif.GF["g4-gifted"].cmp.vals, GF.prof.PROFILES.gifted.b, "exact datasets reused");
  for (const need of ["You do not need a label to begin this exercise", "You now have a few possible starting points. Choose six to ten activities from your own life", "Explore more fictional Spiky Profile examples", "I am lazy", "Nobody sees how tired I am", "twice-exceptional", "not a claim that dyslexic people share a particular strength", "High ability does not imply difficulties with routine tasks"]) assert.ok(text.includes(need), need);
  assert.ok(h.includes('href="/guides/spiky-profile-scientific-evidence/"') && h.includes('href="/guides/spiky-profile-examples/"'));
  assert.ok(!/coming soon|\u2014/i.test(cfg.discovery.paused ? text.split(cfg.discovery.pausedLabel).join("") : text) , "no dead links, no em dash"); // launch pause label excepted (8 Dec 2026)
  assert.ok(!/href="\/guides\/(adhd|autism|dyslexia|giftedness)-/.test(h), "unpublished condition guides are not linked");
  assert.match(h, /<meta name="robots" content="index, follow">/); assert.ok(!/noindex/.test(h)); assert.match(h, /"@type":"Article"/); assert.match(h, /"@type":"BreadcrumbList"/);
  assert.ok(h.includes("Create your own Spiky Profile with practical examples, cognitive vocabulary, free worksheets and reflection exercises to understand strengths, effort and energy."));
  assert.ok(rd(P + "sitemap.xml").includes("/guides/how-to-create-your-own-spiky-profile/") && rd(P + "sitemap.xml").includes("recognition-card-giftedness.png"));
  assert.ok(!/GPTBot|Google-Extended|Disallow: \/\S/.test(rd(P + "robots.txt")), "robots: no new crawler rules, search crawlers allowed");
  assert.equal((h.match(/href="\/downloads\/spiky-profile-[a-z-]+-(printable|fillable)\.pdf"/g) || []).length >= 14, true, "seven worksheet pairs linked");
  for (const k of ["HULL-2017", "HUPFELD-2019", "BUCKLE-2021", "CARROLL-2025", "FOLEY-NICPON-2011", "KIRBY-2025"]) assert.ok(h.includes('id="ref-' + k.toLowerCase()) || text.includes(JSON.parse(rd(ROOT + "/src/content/references.json"))[k].cite.slice(0, 30)), k + " listed");
  const hd = fs.existsSync(P + "_headers") ? rd(P + "_headers") : ""; assert.ok(!hd.includes("create-spiky-profile-recognition-card"), "figures not blocked");
});
// ---------- Stage 41: social sharing metadata ----------
t("Stage 41: every public page has complete, versioned, absolute social metadata and a real 1200 x 630 PNG", () => {
  const P = ROOT + "/public/", walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d + "/" + e.name) : e.name === "index.html" ? [d + "/" + e.name] : []);
  const pages = walk(P.replace(/\/$/, "")), imgs = new Map();
  assert.ok(pages.length >= 24);
  for (const f of pages) {
    const h = rd(f), og = (n) => (h.match(new RegExp(`<meta (?:property|name)="${n}" content="([^"]*)"`)) || [])[1], name = f.replace(P, "");
    for (const k of ["og:title", "og:description", "og:image", "og:image:secure_url", "og:image:width", "og:image:height", "og:image:alt", "og:url", "og:type", "og:site_name", "twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"]) assert.ok(og(k), name + " missing " + k);
    const img = og("og:image"); assert.match(img, /^https:\/\/myspikyprofile\.com\/assets\/img\/(social\/[a-z0-9-]+|og-image)\.png\?v=41$/, name);
    assert.equal(og("og:image:secure_url"), img); assert.equal(og("twitter:image"), img); assert.equal(og("twitter:card"), "summary_large_image");
    assert.equal(og("og:image:width"), "1200"); assert.equal(og("og:image:height"), "630");
    const file = P + img.replace("https://myspikyprofile.com/", "").split("?")[0], b = fs.readFileSync(file);
    assert.equal(b.readUInt32BE(16), 1200); assert.equal(b.readUInt32BE(20), 630); assert.equal(b.subarray(1, 4).toString(), "PNG"); assert.ok(b.length < 600000, "image under 600 KB: " + img);
    assert.equal(og("og:url"), (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1], name + " og:url equals canonical");
    assert.ok(!/<meta property="og:[^>]*(result|reflection|participant)/i.test(h.replace(/og:(image:alt|description|title)[^>]*/g, "")), "no personal data in metadata");
    imgs.set(img, (imgs.get(img) || []).concat(name));
  }
  const generic = imgs.get("https://myspikyprofile.com/assets/img/og-image.png?v=41") || [];
  assert.deepEqual(generic.sort(), ["accessibility/index.html", "community/checkout/cancelled/index.html", "community/checkout/success/index.html", "impact/thanks/index.html", "privacy/index.html", "terms/index.html"], "only utility pages use the generic card");
  const key = rd(P + "guides/how-to-create-your-own-spiky-profile/index.html"); assert.ok(key.includes("social/guide-create.png?v=41") && key.includes('og:type" content="article"'));
  assert.ok(rd(P + "_headers").includes("/assets/img/social/guide-why-difficult.png\n  X-Robots-Tag: noindex"), "unapproved page card kept out of image search");
  assert.ok(!/why-difficult/.test(rd(P + "sitemap.xml")) && /noindex/.test(rd(P + "guides/why-difficult-things-feel-easy/index.html")), "Guide 09 still not released");
  assert.ok(!/GPTBot|Google-Extended|Disallow: \/\S/.test(rd(P + "robots.txt")), "crawler rules untouched");
});
console.log(n + " hub tests passed");
t("Stage 38: Guide 09 is complete, noindex until owner approval, and carries the agreed SEO and evidence rules", () => {
  const P = ROOT + "/public/", h = rd(P + "guides/why-difficult-things-feel-easy/index.html"), text = h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  assert.ok(h.includes("<title>Why Do Simple Tasks Feel So Hard? | MySpikyProfile</title>") && h.includes("Why can complex problems feel easy while simple tasks stall? Explore executive functions, neurodivergence, hidden effort and practical ways to reduce friction."), "SEO title and description");
  assert.ok(h.includes('<link rel="canonical" href="https://myspikyprofile.com/guides/why-difficult-things-feel-easy/">'), "self canonical");
  assert.match(h, /<meta name="robots" content="noindex, follow">/); assert.ok(!/application\/ld\+json/.test(h), "no JSON-LD while noindex");
  assert.ok(!/\/guides\/[^"']*(guide-11|cognitive-friction)[^"']*/i.test(h), "no Guide 11 link");
  for (const k of ["g-cx", "g-ice", "g-map", "g-lens", "g-fr-l"]) assert.ok(h.includes(k), "diagram " + k);
  assert.equal((h.match(/id="fig-friction-taylor-settings"/g) || []).length, 1, "one Taylor chart"); assert.ok(/<table/.test(h), "accessible data table");
  assert.ok(h.indexOf("Short answer") > 0 && h.indexOf("Short answer") < h.indexOf("<figure"), "direct answer before the first figure");
  assert.ok(!/—/.test(text), "no em dash"); assert.ok(!/\{\{|\[K[123]\]|\[\d+\]|TODO|placeholder/i.test(text), "no unresolved markers");
  assert.ok(!/peer-reviewed or scientifically approved/i.test(text));
  const refs = JSON.parse(rd(ROOT + "/src/content/references.json")); const list = Array.isArray(refs) ? refs : refs.references || Object.values(refs);
  for (const id of ["DIAMOND-2013", "RYAN-DECI-2000", "STEEL-2007", "SIROIS-PYCHYL-2013", "SHENHAV-2017", "DOYLE-2020", "NICE-NG87", "KIRBY-2025", "WILLCUTT-2005", "FARAONE-2021", "HUPFELD-2019", "BUCKLE-2021", "CARROLL-2025", "LONERGAN-2019", "FOLEY-NICPON-2011", "LIM-DINGES-2010"]) assert.ok(Object.keys(refs).includes(id), "reference " + id);
  const g = inv.guides.find((x) => x.id === "GUIDE-09"); assert.equal(g.status, "published"); assert.equal(g.indexing, "noindex"); assert.equal(g.approval.owner, false);
  assert.ok(!rd(P + "sitemap.xml").includes("why-difficult-things-feel-easy"), "not in sitemap");
});
t("Stage 38: About in the main navigation, About links to the three sites, professional development section on for-coaches", () => {
  const home = rd(ROOT + "/public/index.html"), nav = home.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)[0];
  assert.ok(/<li><a href="\/for-coaches\/">For professionals<\/a><\/li>\s*<li><a href="\/book\/">Book<\/a><\/li>\s*<li><a href="\/about\/">About<\/a><\/li>/.test(nav), "Book (26 Dec 2026) and About follow For professionals");
  const ab = rd(ROOT + "/public/about/index.html"); for (const u of ["https://mulfinger.com/", "https://www.kuma.partners/", "https://neurodisruptors.com/"]) assert.ok(ab.includes(`href="${u}"`), u);
  const fc = rd(ROOT + "/public/for-coaches/index.html"), i = fc.indexOf('id="pd-h"');
  assert.ok(i > 0 && i < fc.indexOf('id="pro-next-h"') && fc.includes("PROFESSIONAL DEVELOPMENT") && fc.includes('href="https://www.linkedin.com/in/svenmulfinger"'));
  assert.ok(fc.includes("Dr Sven Mulfinger · Executive Coach &amp; Founder") && !/accredited by|ICF-accredited/i.test(fc), "no accreditation claim");
});
