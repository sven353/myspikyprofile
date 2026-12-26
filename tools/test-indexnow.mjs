// Tests for the IndexNow integration. Run: node tools/test-indexnow.mjs   (or: npm test)
// Builds the site, then simulates deploys against a local mock of the live site and of the IndexNow endpoint.
// It never contacts the real IndexNow service or the real website: every request goes to a local mock server.
import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import http from "node:http"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), require = createRequire(import.meta.url);
const lib = require("../plugins/indexnow/lib.js");
const plugin = require("../plugins/indexnow/index.js");
const KEY = JSON.parse(fs.readFileSync(ROOT + "/site.config.json", "utf8")).indexNow.key;
execFileSync("node", [ROOT + "/tools/build.mjs"], { cwd: ROOT, stdio: "pipe" });

// ---- mock server: serves a directory as "the live site" and records IndexNow POSTs ----
let liveDir = null, posts = [], postScript = [], requests = 0;
const server = http.createServer((req, res) => {
  requests++;
  if (req.method === "POST" && req.url === "/indexnow") {
    let b = ""; req.on("data", (d) => (b += d));
    req.on("end", () => {
      posts.push({ headers: req.headers, body: JSON.parse(b) });
      const step = postScript.shift() || { status: 200 };
      if (step.drop) return req.socket.destroy();
      res.writeHead(step.status, step.headers || {}); res.end(step.text || "");
    });
    return;
  }
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = liveDir && path.join(liveDir, p.endsWith("/") ? p + "index.html" : p);
  if (file && file.startsWith(liveDir) && fs.existsSync(file) && fs.statSync(file).isFile()) { res.writeHead(200, { "content-type": "text/html" }); res.end(fs.readFileSync(file)); }
  else { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const ORIGIN = "http://127.0.0.1:" + server.address().port;

// ---- helpers ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "indexnow-test-"));
let n = 0;
function copySite(mutate) { // a copy of public/ with the production origin rewritten to the mock origin
  const dir = path.join(tmp, "site" + ++n); fs.cpSync(ROOT + "/public", dir, { recursive: true });
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(html|xml|txt)$/.test(e.name)) fs.writeFileSync(p, fs.readFileSync(p, "utf8").replaceAll("https://myspikyprofile.com", ORIGIN)); } })(dir);
  if (mutate) mutate(dir);
  return dir;
}
const cfgOpts = { siteUrl: ORIGIN, allowInsecure: true };
const FAST = { pollIntervalMs: 5, maxPolls: 3, retryDelayMs: 1 };
let logs = [];
const realLog = console.log, realWarn = console.warn;
const capture = () => { logs = []; console.log = (m) => logs.push(String(m)); console.warn = (m) => logs.push(String(m)); };
const release = () => { console.log = realLog; console.warn = realWarn; };
const prod = (extra = {}) => ({ CONTEXT: "production", DEPLOY_ID: "t" + ++n, ...extra });
const ctx = (publishDir, env) => ({ root: ROOT, publishDir, env, cfgOpts, opts: { ...FAST, endpoint: ORIGIN + "/indexnow" } });
async function deploy(oldDir, newDir, env) { // one simulated deploy: snapshot old live, publish new, then submit
  posts = []; capture(); liveDir = oldDir;
  try { await lib.runPostBuild(ctx(newDir, env)); liveDir = newDir; return await lib.runSuccess(ctx(newDir, env)); } finally { release(); }
}
const submitted = () => posts.flatMap((p) => p.body.urlList).sort();
const rel = (list) => list.map((u) => u.replace(ORIGIN, "")).sort();

let passed = 0, failed = 0;
async function test(name, fn) { try { await fn(); passed++; realLog("  ok   " + name); } catch (e) { failed++; release(); realLog("  FAIL " + name + "\n       " + String(e.message).split("\n").join("\n       ")); } }

realLog("IndexNow tests");

await test("the key file is built at the site root with only the key", () => {
  assert.equal(fs.readFileSync(`${ROOT}/public/${KEY}.txt`, "utf8"), KEY);
  assert.equal(KEY, "9b23ad85af874c2b99bc6e8bdcaa729e");
  assert.ok(!fs.readFileSync(ROOT + "/public/sitemap.xml", "utf8").includes(KEY));
  assert.ok(!/Disallow/i.test(fs.readFileSync(ROOT + "/public/robots.txt", "utf8")));
});

await test("exactly 37 canonical indexable URLs are found (23 plus the English gender guide, the eight Community pages from 21 Dec 2026 and the three free-session pages from Round 2 the Visual Library from 22 Dec 2026 and the Book page from 26 Dec 2026; its de, es and fr versions redirect to it since 14 Dec 2026), and the 404 page is excluded", () => {
  const built = lib.readBuilt(ROOT + "/public", lib.loadConfig(ROOT));
  assert.equal(built.pages.length, 37);
  assert.ok(built.pages.every((p) => p.url.startsWith("https://myspikyprofile.com/")));
  assert.ok(built.excluded.some((x) => x.url === "/404.html" && x.reason === "404 page"));
});

await test("non-canonical, noindex, private, foreign and malformed sitemap entries are excluded", () => {
  const dir = copySite((d) => {
    fs.mkdirSync(d + "/research/lab", { recursive: true }); fs.writeFileSync(d + "/research/lab/index.html", fs.readFileSync(d + "/about/index.html"));
    fs.mkdirSync(d + "/draft", { recursive: true }); fs.writeFileSync(d + "/draft/index.html", fs.readFileSync(d + "/about/index.html")); // canonical points at /about/
    fs.mkdirSync(d + "/hidden", { recursive: true }); fs.writeFileSync(d + "/hidden/index.html", fs.readFileSync(d + "/about/index.html", "utf8").replace('content="index, follow"', 'content="noindex"').replace(`${ORIGIN}/about/`, `${ORIGIN}/hidden/`));
    const extra = [`${ORIGIN}/research/lab/`, `${ORIGIN}/draft/`, `${ORIGIN}/hidden/`, `${ORIGIN}/missing/`, `${ORIGIN}/about/?x=1`, "https://other.example/", `${ORIGIN}/404.html`, "notaurl"].map((u) => `<url><loc>${u}</loc></url>`).join("");
    fs.writeFileSync(d + "/sitemap.xml", fs.readFileSync(d + "/sitemap.xml", "utf8").replace("</urlset>", extra + "</urlset>"));
  });
  const built = lib.readBuilt(dir, lib.loadConfig(ROOT, cfgOpts));
  assert.equal(built.pages.length, 37);
  const why = Object.fromEntries(built.excluded.map((x) => [x.url.replace(ORIGIN, ""), x.reason]));
  assert.match(why["/research/lab/"], /private or research path/); assert.equal(why["/research/"], undefined, "the public /research/ evidence page is not excluded"); assert.match(why["/draft/"], /non-canonical/); assert.match(why["/hidden/"], /noindex/);
  assert.match(why["/missing/"], /no built page/); assert.match(why["/about/?x=1"], /query string/); assert.match(why["https://other.example/"], /not on the site host/);
  assert.match(why["/404.html"], /404 page/); assert.match(why["notaurl"], /not a valid URL/);
});

await test("preview deploys, branch deploys and the kill switch make no network calls at all", async () => {
  const dir = copySite();
  for (const env of [{ CONTEXT: "deploy-preview" }, { CONTEXT: "branch-deploy" }, { CONTEXT: "dev" }, {}, { CONTEXT: "production", INDEXNOW_DISABLE: "1" }]) {
    requests = 0; posts = []; liveDir = dir; capture(); const e = { DEPLOY_ID: "x" + ++n, ...env };
    await lib.runPostBuild(ctx(dir, e)); const r = await lib.runSuccess(ctx(dir, e)); release();
    assert.equal(requests, 0, JSON.stringify(env)); assert.equal(posts.length, 0); assert.equal(r.summary, null);
  }
});

await test("initial launch: nothing live yet, all 37 URLs go out in one correct request", async () => {
  const site = copySite(), empty = fs.mkdtempSync(path.join(tmp, "empty"));
  const r = await deploy(empty, site, prod());
  assert.equal(posts.length, 1); assert.equal(posts[0].headers["content-type"], "application/json; charset=utf-8");
  const b = posts[0].body; assert.equal(b.key, KEY); assert.equal(b.host, new URL(ORIGIN).host); assert.equal(b.keyLocation, `${ORIGIN}/${KEY}.txt`);
  assert.equal(b.urlList.length, 37); assert.ok(b.urlList.every((u) => u.startsWith(ORIGIN + "/")) && !b.urlList.some((u) => /404|\.txt|\.xml/.test(u)));
  assert.match(r.summary, /Submitted 37 URLs/); assert.ok(logs.some((l) => /Initial launch/.test(l)));
});

await test("initial launch also applies when the live site already exists but the key file is not live yet", async () => {
  const old = copySite((d) => fs.rmSync(`${d}/${KEY}.txt`)), site = copySite();
  await deploy(old, site, prod()); assert.equal(submitted().length, 37);
});

await test("unchanged redeploy submits nothing", async () => {
  const site = copySite(); const r = await deploy(site, copySite(), prod());
  assert.equal(posts.length, 0); assert.match(r.summary, /No new, changed or deleted/);
});

await test("a new asset version alone is not a change", async () => {
  const site = copySite(), next = copySite((d) => { (function w(x) { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); if (e.isDirectory()) w(p); else if (e.name.endsWith(".html")) fs.writeFileSync(p, fs.readFileSync(p, "utf8").replaceAll("?v=20261203", "?v=20270101")); } })(d); });
  await deploy(site, next, prod()); assert.equal(posts.length, 0);
});

await test("incremental deploy submits only the new, changed and deleted URLs", async () => {
  const old = copySite((d) => { // old live site has a page that is about to be deleted, and lacks one that is about to be new
    fs.mkdirSync(d + "/old-page", { recursive: true }); fs.writeFileSync(d + "/old-page/index.html", fs.readFileSync(d + "/faq/index.html", "utf8").replaceAll(`${ORIGIN}/faq/`, `${ORIGIN}/old-page/`));
    fs.writeFileSync(d + "/sitemap.xml", fs.readFileSync(d + "/sitemap.xml", "utf8").replace("</urlset>", `<url><loc>${ORIGIN}/old-page/</loc></url></urlset>`));
    fs.rmSync(d + "/terms", { recursive: true });
    fs.writeFileSync(d + "/sitemap.xml", fs.readFileSync(d + "/sitemap.xml", "utf8").replace(`<url><loc>${ORIGIN}/terms/</loc><lastmod>2026-12-03</lastmod></url>`, ""));
  });
  const next = copySite((d) => fs.writeFileSync(d + "/about/index.html", fs.readFileSync(d + "/about/index.html", "utf8").replace("</main>", "<p>New paragraph.</p></main>")));
  const r = await deploy(old, next, prod());
  assert.deepEqual(rel(submitted()), ["/about/", "/old-page/", "/terms/"]);
  assert.match(r.summary, /Submitted 3 URLs/);
});

await test("a deleted URL that still answers 200 is not submitted", async () => {
  const withGhost = (d) => { fs.mkdirSync(d + "/ghost", { recursive: true }); fs.writeFileSync(d + "/ghost/index.html", "<html>x</html>"); };
  const old = copySite((d) => { withGhost(d); fs.writeFileSync(d + "/sitemap.xml", fs.readFileSync(d + "/sitemap.xml", "utf8").replace("</urlset>", `<url><loc>${ORIGIN}/ghost/</loc></url></urlset>`)); });
  const next = copySite(), stillThere = copySite(withGhost), env = prod();
  posts = []; capture(); liveDir = old; await lib.runPostBuild(ctx(next, env)); liveDir = stillThere; await lib.runSuccess(ctx(next, env)); release();
  assert.ok(logs.some((l) => /Not submitted: .*\/ghost\/ \(deleted URL still answers HTTP 200/.test(l)), logs.join("\n")); assert.equal(posts.length, 0);
});

await test("if live bytes differ from the build but not from the previous deploy, nothing is submitted", async () => {
  const old = copySite(); const next = copySite();
  const processed = (d) => (function w(x) { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); if (e.isDirectory()) w(p); else if (e.name.endsWith("index.html")) fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace("<html ", "<html data-processed=\"1\" ")); } })(d);
  processed(old); // the "live" site is post-processed in the same way every time, so live-to-live is identical
  const liveNew = copySite(processed);
  posts = []; capture(); liveDir = old; await lib.runPostBuild(ctx(next, prod())); liveDir = liveNew; await lib.runSuccess(ctx(next, prod())); release();
  assert.equal(posts.length, 0);
});

await test("key file not reachable after deploy: nothing is submitted and the log says how to recover", async () => {
  const site = copySite(), noKey = copySite((d) => fs.rmSync(`${d}/${KEY}.txt`));
  posts = []; capture(); liveDir = fs.mkdtempSync(path.join(tmp, "empty")); await lib.runPostBuild(ctx(site, prod())); liveDir = noKey; const r = await lib.runSuccess(ctx(site, prod())); release();
  assert.equal(posts.length, 0); assert.ok(logs.some((l) => /key file is not reachable.*--submit-all/.test(l))); assert.match(r.summary, /key file is not reachable/);
});

await test("server errors are retried, then reported, and nothing throws", async () => {
  const site = copySite(), empty = fs.mkdtempSync(path.join(tmp, "empty"));
  postScript = [{ status: 500, text: "boom" }, { status: 429, headers: { "retry-after": "0" } }, { status: 503 }];
  const r = await deploy(empty, site, prod());
  assert.equal(posts.length, 3); assert.match(r.summary, /Submission failed \(HTTP 503\)/); assert.ok(logs.some((l) => /WARNING.*did not accept 37 URLs/.test(l)));
});

await test("a temporary failure then success is accepted", async () => {
  postScript = [{ status: 429, headers: { "retry-after": "0" } }, { status: 202 }];
  const r = await deploy(fs.mkdtempSync(path.join(tmp, "empty")), copySite(), prod());
  assert.equal(posts.length, 2); assert.match(r.summary, /Submitted 37 URLs/);
});

await test("a 403 (key rejected) is not retried and is explained", async () => {
  postScript = [{ status: 403 }]; const r = await deploy(fs.mkdtempSync(path.join(tmp, "empty")), copySite(), prod());
  assert.equal(posts.length, 1); assert.ok(logs.some((l) => /HTTP 403 \(key could not be verified/.test(l))); assert.match(r.summary, /HTTP 403/);
});

await test("an unreachable endpoint (connection dropped) is retried and does not throw", async () => {
  postScript = [{ drop: true }, { drop: true }, { drop: true }]; const r = await deploy(fs.mkdtempSync(path.join(tmp, "empty")), copySite(), prod());
  assert.equal(posts.length, 3); assert.match(r.summary, /Submission failed/);
});

await test("a broken build output or config never throws into the build", async () => {
  capture(); const a = await lib.runPostBuild({ root: ROOT, publishDir: path.join(tmp, "nope"), env: prod(), cfgOpts, opts: FAST });
  const b = await lib.runSuccess({ env: prod(), opts: FAST }); release();
  assert.equal(a, null); assert.match(b.summary, /no plan was prepared/); assert.ok(logs.some((l) => /deployment is not affected/.test(l)));
});

await test("the plugin hooks call through, show a summary and never throw (no network involved)", async () => {
  // A repo root whose siteUrl is plain http makes the plugin stop before any request is made, so this can never touch
  // the real website or the real IndexNow service, even on a computer that is online.
  const root = fs.mkdtempSync(path.join(tmp, "root")), cfg = JSON.parse(fs.readFileSync(ROOT + "/site.config.json", "utf8"));
  cfg.siteUrl = "http://127.0.0.1:9"; fs.writeFileSync(root + "/site.config.json", JSON.stringify(cfg)); fs.writeFileSync(root + "/netlify.toml", "");
  const saved = { ...process.env }; Object.assign(process.env, prod()); let shown = null; requests = 0; posts = [];
  try {
    capture();
    await plugin.onPostBuild({ constants: { PUBLISH_DIR: copySite(), CONFIG_PATH: root + "/netlify.toml" } });
    await plugin.onSuccess({ utils: { status: { show: (s) => (shown = s) } } }); release();
  } finally { for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k]; Object.assign(process.env, saved); }
  assert.ok(shown && shown.title === "IndexNow" && /no plan was prepared/.test(shown.summary)); assert.equal(requests, 0); assert.equal(posts.length, 0);
  assert.ok(logs.some((l) => /siteUrl must use https.*deployment is not affected/.test(l)), logs.join("\n"));
});

await test("dry run sends nothing", async () => {
  const r = await deploy(fs.mkdtempSync(path.join(tmp, "empty")), copySite(), prod({ INDEXNOW_DRY_RUN: "1" }));
  assert.equal(posts.length, 0); assert.ok(logs.some((l) => /Dry run: would POST 37 URLs/.test(l))); assert.match(r.summary, /Submitted 37 URLs/);
});

await test("forced submission sends all URLs even when nothing changed", async () => {
  const site = copySite(); await deploy(site, copySite(), prod({ INDEXNOW_FORCE_ALL: "1" })); assert.equal(submitted().length, 37);
});

await test("URLs outside the host are refused", async () => {
  await assert.rejects(() => lib.submit(lib.loadConfig(ROOT), ["https://evil.example/"], { endpoint: ORIGIN + "/indexnow" }), /refusing to submit/);
});

await test("the build fails if the key file is missing, wrong or blocked", () => {
  const run = (setup) => { const d = fs.mkdtempSync(path.join(tmp, "repo")); fs.cpSync(ROOT, d, { recursive: true, filter: (s) => !/[\\/](\.git|public)([\\/]|$)/.test(s) }); setup(d); try { execFileSync("node", [d + "/tools/build.mjs"], { cwd: d, stdio: "pipe" }); return ""; } catch (e) { return String(e.stderr); } };
  assert.match(run((d) => fs.rmSync(`${d}/src/root/${KEY}.txt`)), /key file .* is missing/);
  assert.match(run((d) => fs.writeFileSync(`${d}/src/root/${KEY}.txt`, KEY + "\n")), /must contain only the key/);
  assert.match(run((d) => { const f = d + "/site.config.json", c = JSON.parse(fs.readFileSync(f, "utf8")); c.indexNow.key = "short"; fs.writeFileSync(f, JSON.stringify(c)); }), /not a valid IndexNow key/);
  assert.equal(run(() => {}), "");
});

server.close(); fs.rmSync(tmp, { recursive: true, force: true });
realLog(`\n${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
