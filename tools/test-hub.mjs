// Stage 21 Knowledge Hub tests. Run: node tools/test-hub.mjs   (also part of npm test)
// Builds production and preview, then checks that unapproved guides cannot reach production and that the preview is self-consistent.
import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), rd = (f) => fs.readFileSync(f, "utf8");
const build = (env) => execFileSync("node", [ROOT + "/tools/build.mjs"], { cwd: ROOT, stdio: "pipe", env: { ...process.env, ...env } });
const inv = JSON.parse(rd(ROOT + "/src/content/hub/guides.json")), res = JSON.parse(rd(ROOT + "/src/content/hub/resources.json"));
const cfg = JSON.parse(rd(ROOT + "/site.config.json"));
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok " + name); };

t("inventory has 15 guides with unique ids and routes", () => {
  assert.equal(inv.guides.length, 15);
  assert.equal(new Set(inv.guides.map((g) => g.id)).size, 15);
  assert.equal(new Set(inv.guides.map((g) => g.route)).size, 15);
  for (const g of inv.guides) { assert.ok(inv.statuses.includes(g.status), g.id + " status"); assert.ok(g.primaryIntent && g.outline?.length, g.id + " fields"); }
});
t("resource library has 7 resources and no file is claimed before it exists", () => {
  assert.equal((res.resources || res).length, 7);
  for (const r of res.resources || res) assert.ok(r.file === null || fs.existsSync(ROOT + "/src" + r.file), r.id);
});
build({ GUIDES_PREVIEW: "" });
t("production: hub public, noindex, two live editions, outside the sitemap", () => {
  assert.equal(cfg.guides.status, "public");
  assert.notEqual(cfg.guides.indexing, "index");
  const P = ROOT + "/public/guides/";
  for (const f of ["index.html", "complete-guide-to-spiky-profiles/index.html", "spiky-profile-scientific-evidence/index.html"]) {
    const h = rd(P + f);
    assert.match(h, /<meta name="robots" content="noindex, follow">/, f);
    assert.match(h, /<link rel="canonical" href="https:\/\/myspikyprofile\.com\/guides\//, f + " canonical");
    assert.ok(!/application\/ld\+json[^<]*"@type":"Article"/.test(h), f + " no Article JSON-LD while noindex");
    assert.ok(!/\u2014/.test(h), f + " no em dash");
  }
  assert.ok(!/\/guides\//.test(rd(ROOT + "/public/sitemap.xml")), "no guide URL in the sitemap while noindex");
  assert.ok(/User-agent: \*\nAllow: \//.test(rd(ROOT + "/public/robots.txt")), "production robots.txt unchanged");
  assert.ok(/href="\/about\/"[^>]*>Dr\. Sven Mulfinger/.test(rd(ROOT + "/public/index.html")), "homepage About link");
});
t("hub: every unpublished guide is a Coming soon entry, plain text, no link, no button, no handler", () => {
  const h = rd(ROOT + "/public/guides/index.html"), items = h.match(/<li[^>]*class="is-soon"[\s\S]*?<\/li>/g) || [];
  assert.equal(items.length, inv.guides.filter((g) => g.status !== "published").length);
  for (const li of items) { assert.ok(/Coming soon/.test(li)); assert.ok(!/<a[\s>]|<button|onclick|href=|role="link"|tabindex/i.test(li), "soon item is inert: " + li.slice(0, 80)); }
  const live = inv.guides.filter((g) => g.status !== "published").map((g) => g.route);
  for (const r of live) assert.ok(!h.includes('href="' + r + '"'), "no link to " + r);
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
  assert.ok(!/download[^>]*\.pdf/i.test(h), "no PDF download link before a PDF exists");
  assert.ok(!/—/.test(h), "no em dash");
});
t("preview: drafts exist only in the local preview, planned guides have no page", () => {
  for (const g of inv.guides.filter((x) => x.status === "planned")) assert.ok(!fs.existsSync(ROOT + "/public-preview" + g.route + "index.html"), g.id);
  for (const g of inv.guides.filter((x) => ["drafting", "review", "approved"].includes(x.status))) assert.ok(fs.existsSync(ROOT + "/public-preview" + g.route + "index.html"), g.id);
});
t("production: unapproved drafts are never built or listed", () => {
  const prod = ROOT + "/public";
  for (const g of inv.guides.filter((x) => x.status !== "published")) assert.ok(!fs.existsSync(prod + g.route + "index.html"), g.id);
  assert.ok(!/\/guides\//.test(rd(prod + "/sitemap.xml")), "no guide URL in the production sitemap");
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
  for (const e of j.guides[0].editions) e.indexing = "index";
  fs.writeFileSync(gp, JSON.stringify(j));
  fs.writeFileSync(tmp + "/site.config.json", rd(tmp + "/site.config.json").replace(/"indexing":\s*"noindex"/, '"indexing": "index"'));
  execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" });
  const P = tmp + "/public", g1 = rd(P + "/guides/complete-guide-to-spiky-profiles/index.html"), sc = rd(P + "/guides/spiky-profile-scientific-evidence/index.html");
  for (const h of [g1, sc]) { assert.match(h, /<meta name="robots" content="index, follow">/); assert.match(h, /"@type":"Article"/); assert.match(h, /"@type":"BreadcrumbList"/); }
  const sm = rd(P + "/sitemap.xml"); assert.ok(sm.includes("/guides/complete-guide-to-spiky-profiles/") && sm.includes("/guides/spiky-profile-scientific-evidence/") && !sm.includes("adhd-and"));
  // publish one more guide: page, link, sitemap, label removed
  const j2 = JSON.parse(rd(gp)), g = j2.guides.find((x) => x.id === "GUIDE-13"); g.status = "published"; fs.writeFileSync(gp, JSON.stringify(j2));
  let out = ""; try { execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" }); } catch (e) { out = String(e.stdout || e); }
  assert.ok(fs.existsSync(P + g.route + "index.html"), "published guide page is generated: " + out.slice(0, 300)); { const land = rd(P + "/guides/index.html"); assert.ok(land.includes('href="' + g.route + '"')); assert.ok(!new RegExp('<li[^>]*class="is-soon"(?:(?!</li>)[\\s\\S])*' + g.title.replace(/[?.]/g, "\\$&") + '').test(land)); }
  fs.rmSync(tmp, { recursive: true, force: true });
});
t("GUIDE-02: all providers in one data-driven table, no inline script or style (CSP), no ranking", () => {
  const h = rd(ROOT + "/public/guides/spiky-profile-tests-compared/index.html"), pv = JSON.parse(rd(ROOT + "/src/content/hub/assessment-providers.json")).providers;
  assert.equal((h.match(/<tr data-free=/g) || []).length, pv.length);
  for (const p of pv) assert.ok(h.includes(p.name.replace(/&/g, "&amp;")), p.name);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(h), "inline script"); assert.ok(!/ style="/.test(h), "inline style attribute");
  assert.ok(/id="prov-find" hidden/.test(h), "finder hidden until script runs");
  assert.ok(!/\b(best (tool|test|assessment)|top-rated|our winner|#1|number one)\b/i.test(h.replace(/<[^>]+>/g, " ")), "no ranking language");
  assert.ok(!/\u2014/.test(h));
});
console.log(n + " hub tests passed");
