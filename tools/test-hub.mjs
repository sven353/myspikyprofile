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
t("production: hub closed and no hub output", () => {
  assert.equal(cfg.guides.status, "closed");
  assert.ok(!fs.existsSync(ROOT + "/public/guides"));
  assert.ok(!/\/guides\//.test(rd(ROOT + "/public/sitemap.xml")));
  for (const f of ["index.html", "about/index.html", "faq/index.html"]) assert.ok(!/href="\/guides\//.test(rd(ROOT + "/public/" + f)), f + " links to the hub");
  assert.ok(/href="\/about\/"[^>]*>Dr\. Sven Mulfinger/.test(rd(ROOT + "/public/index.html")), "homepage About link");
  assert.ok(/User-agent: \*\nAllow: \//.test(rd(ROOT + "/public/robots.txt")), "production robots.txt unchanged");
});
build({ GUIDES_PREVIEW: "1" });
t("preview: noindex, outside the sitemap, robots disallow", () => {
  assert.ok(!/\/guides\//.test(rd(ROOT + "/public-preview/sitemap.xml")));
  assert.match(rd(ROOT + "/public-preview/robots.txt"), /Disallow: \//);
  for (const f of ["guides/index.html", "guides/preview-article/index.html"]) {
    const h = rd(ROOT + "/public-preview/" + f);
    assert.match(h, /<meta name="robots" content="noindex">/, f); assert.ok(!/rel="canonical"/.test(h), f + " canonical"); assert.match(h, /Preview build/, f + " banner");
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
t("progressive publication: only GUIDE-01 published, in a throw-away copy", () => {
  const tmp = fs.mkdtempSync("/tmp/hub-prog-"), skip = new Set(["node_modules", "public", "public-preview", ".git"]);
  fs.cpSync(ROOT, tmp, { recursive: true, filter: (s) => !skip.has(path.basename(s)) });
  const gp = tmp + "/src/content/hub/guides.json", j = JSON.parse(rd(gp));
  for (const g of j.guides) g.status = g.id === "GUIDE-01" ? "published" : g.status === "published" ? "drafting" : g.status;
  fs.writeFileSync(gp, JSON.stringify(j));
  fs.writeFileSync(tmp + "/site.config.json", rd(tmp + "/site.config.json").replace(/("guides":\s*\{\s*"status":\s*)"closed"/, '$1"public"'));
  execFileSync("node", [tmp + "/tools/build.mjs"], { cwd: tmp, stdio: "pipe" });
  const P = tmp + "/public", g1 = rd(P + "/guides/complete-guide-to-spiky-profiles/index.html"), land = rd(P + "/guides/index.html");
  assert.ok(!fs.existsSync(P + "/guides/spiky-profile-examples/index.html"), "unpublished guide has no page");
  assert.ok(!/href="\/guides\/(adhd|autism|dyslexia|giftedness|spiky-profile-examples|how-to)/.test(g1), "links to unpublished guides are plain text");
  assert.ok(/ADHD and the Spiky Profile/.test(g1), "link text is kept");
  assert.ok(!/In preparation|In review/.test(land), "landing page lists only what exists");
  assert.ok(land.includes('href="/guides/complete-guide-to-spiky-profiles/"'));
  assert.match(g1, /<link rel="canonical" href="https:\/\/myspikyprofile.com\/guides\/complete-guide-to-spiky-profiles\/">/);
  assert.match(g1, /"@type":"Article"/); assert.match(g1, /"@type":"BreadcrumbList"/);
  const sm = rd(P + "/sitemap.xml"); assert.ok(sm.includes("/guides/complete-guide-to-spiky-profiles/") && !sm.includes("adhd-and-the"));
  fs.rmSync(tmp, { recursive: true, force: true });
});
console.log(n + " hub tests passed");
