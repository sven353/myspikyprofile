"use strict";
// IndexNow support for myspikyprofile.com. No dependencies. Needs Node 18 or later (global fetch).
// Used by the Netlify build plugin (index.js) and by the manual tool (tools/indexnow.mjs).
//
// How it works
//   onPostBuild (before the new deploy is published): read the built sitemap, keep only canonical indexable pages,
//     and take a snapshot of what is live right now (the previous deploy).
//   onSuccess (after the new deploy is published): wait until the new version is live, work out which URLs are
//     new, changed or deleted, and submit them to IndexNow.
// Nothing here ever throws into the build. Every failure is logged and the deployment is left alone.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

const KEY_RE = /^[A-Za-z0-9-]{8,128}$/;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS_PER_REQUEST = 10000;
const UA = "myspikyprofile-indexnow/1.0 (+https://myspikyprofile.com/)";
// Defence in depth. The sitemap only ever lists public pages, but nothing on a research, admin or invitation path
// may be submitted even if one were listed by mistake.
// Stage 9: /research/ is the public "Research and evidence" article. Anything below it, and every other research path, stays excluded.
const PUBLIC_EVIDENCE_PAGE = "/research/";
const EXCLUDED_PATH = /(^|\/)(admin|research|nlos-research|lab-[^/]*|invit[^/]*|access-code|rc\d+)(\/|$)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (m) => console.log("[IndexNow] " + m);
const warn = (m) => console.warn("[IndexNow] WARNING: " + m);
const msg = (e) => String((e && e.message) || e);

// ---------- configuration ----------
function loadConfig(root, o = {}) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, "site.config.json"), "utf8"));
  const key = cfg.indexNow && cfg.indexNow.key;
  if (!KEY_RE.test(key || "")) throw new Error("site.config.json: indexNow.key is missing or is not a valid IndexNow key");
  const u = new URL(o.siteUrl || cfg.siteUrl);
  if (u.protocol !== "https:" && !o.allowInsecure) throw new Error("siteUrl must use https");
  if (u.pathname !== "/" && u.pathname !== "") throw new Error("siteUrl must be a bare origin");
  return { siteUrl: u.origin, host: u.host, key, keyLocation: `${u.origin}/${key}.txt` };
}

// ---------- what the build produced ----------
const hashHtml = (html) =>
  crypto.createHash("sha256").update(String(html).replace(/\?v=\d+/g, "").replace(/\s+/g, " ").trim()).digest("hex");
const locsOf = (xml) => [...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
const pageFile = (publishDir, pathname) => path.join(publishDir, pathname.endsWith("/") ? pathname + "index.html" : pathname);

function walkHtml(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, base, out);
    else if (e.name.endsWith(".html")) out.push("/" + path.relative(base, p).split(path.sep).join("/"));
  }
  return out;
}

// Returns { pages: [{ url, hash }], excluded: [{ url, reason }] }. Only pages that are in the sitemap, have a canonical
// address equal to their sitemap address and are not marked noindex are kept.
function readBuilt(publishDir, cfg) {
  const locs = new Set(locsOf(fs.readFileSync(path.join(publishDir, "sitemap.xml"), "utf8")));
  const pages = [], excluded = [];
  for (const loc of locs) {
    const why = []; let u = null, html = null;
    try { u = new URL(loc); } catch { excluded.push({ url: loc, reason: "not a valid URL" }); continue; }
    if (u.origin !== cfg.siteUrl) why.push("not on the site host");
    if (u.search || u.hash) why.push("has a query string or fragment");
    if (EXCLUDED_PATH.test(u.pathname) && u.pathname !== PUBLIC_EVIDENCE_PAGE) why.push("private or research path");
    if (/^\/404(\.html|\/)?$/.test(u.pathname)) why.push("404 page");
    if (!why.length) {
      const file = path.resolve(pageFile(publishDir, u.pathname));
      if (!file.startsWith(path.resolve(publishDir) + path.sep) || !fs.existsSync(file)) why.push("no built page");
      else html = fs.readFileSync(file, "utf8");
    }
    if (html) {
      const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
      if (canon !== loc) why.push("non-canonical (canonical is " + (canon || "missing") + ")");
      if (/<meta name="robots" content="[^"]*noindex/i.test(html)) why.push("noindex");
    }
    if (why.length) excluded.push({ url: loc, reason: why.join(", ") });
    else pages.push({ url: loc, hash: hashHtml(html) });
  }
  // Built pages that are not in the sitemap at all (the 404 page, noindex pages) are reported for the log only.
  const listed = new Set([...locs].map((l) => { try { return new URL(l).pathname; } catch { return ""; } }));
  for (const f of walkHtml(publishDir)) {
    const p = f.endsWith("/index.html") ? f.slice(0, -"index.html".length) : f;
    if (!listed.has(p)) excluded.push({ url: p, reason: /^\/404/.test(p) ? "404 page" : "not in the sitemap" });
  }
  pages.sort((a, b) => (a.url < b.url ? -1 : 1));
  return { pages, excluded };
}

// ---------- what is live ----------
async function fetchLive(url, o = {}) {
  try {
    const res = await fetch(url, { redirect: "follow", headers: { "user-agent": UA, "cache-control": "no-cache" }, signal: AbortSignal.timeout(o.timeoutMs || 10000) });
    const text = await res.text();
    if (new URL(res.url).origin !== new URL(url).origin) return { status: 0, error: "redirected to " + new URL(res.url).origin };
    return { status: res.status, text };
  } catch (e) {
    return { status: 0, error: String((e && e.cause && e.cause.code) || msg(e)) };
  }
}
const liveKeyOk = async (cfg, o) => { const r = await fetchLive(cfg.keyLocation, o); return r.status === 200 && r.text.trim() === cfg.key; };

async function snapshotLive(cfg, built, o = {}) {
  const pages = {};
  const [keyLive, sm] = await Promise.all([
    liveKeyOk(cfg, o),
    fetchLive(cfg.siteUrl + "/sitemap.xml", o),
    ...built.pages.map(async (p) => {
      const r = await fetchLive(p.url, o);
      pages[p.url] = { status: r.status, hash: r.status === 200 ? hashHtml(r.text) : null, error: r.error };
    }),
  ]);
  return { keyLive, pages, previousUrls: sm.status === 200 && /<urlset/.test(sm.text) ? locsOf(sm.text) : null };
}

// ---------- the plan ----------
// initial     the key file is not live yet, so this deploy introduces IndexNow: submit every canonical URL
// forced      INDEXNOW_FORCE_ALL=1: submit every canonical URL
// incremental submit only new, changed or deleted URLs
function makePlan(cfg, built, baseline, o = {}) {
  const mode = o.forceAll ? "forced" : baseline.keyLive ? "incremental" : "initial";
  const cand = (p, kind, baselineHash) => ({ url: p.url, kind, builtHash: p.hash, baselineHash });
  if (mode !== "incremental") return { mode, candidates: built.pages.map((p) => cand(p, "all", null)), deleted: [], unchanged: 0 };
  const candidates = []; let unchanged = 0;
  for (const p of built.pages) {
    const b = baseline.pages[p.url] || {};
    if (b.status === 404 || b.status === 410) candidates.push(cand(p, "new", null));
    else if (b.status === 200 && b.hash === p.hash) unchanged++;
    else if (b.status === 200) candidates.push(cand(p, "changed", b.hash));
    else candidates.push(cand(p, "unverified", null)); // previous state unknown: treat as changed
  }
  const now = new Set(built.pages.map((p) => p.url));
  const deleted = (baseline.previousUrls || []).filter((u) => !now.has(u) && u.startsWith(cfg.siteUrl + "/"));
  return { mode, candidates, deleted, unchanged };
}

// Waits until the new version is really live. Returns what is safe to submit and what was dropped, with reasons.
async function confirmLive(cfg, plan, o = {}) {
  const pollMs = o.pollIntervalMs ?? 10000, maxPolls = o.maxPolls ?? 6;
  let pending = plan.candidates.slice(), pendingDel = plan.deleted.slice(), keyOk = false;
  const submit = [], submitDeleted = [], last = new Map();
  for (let i = 0; i < maxPolls; i++) {
    if (i) await sleep(pollMs);
    if (!keyOk) keyOk = await liveKeyOk(cfg, o);
    pending = (await Promise.all(pending.map(async (c) => {
      const r = await fetchLive(c.url, o);
      const h = r.status === 200 ? hashHtml(r.text) : null;
      last.set(c.url, { status: r.status, hash: h, error: r.error });
      const live = r.status === 200 && (c.kind === "all" || h === c.builtHash || h !== c.baselineHash);
      if (live) submit.push(c.url);
      return live ? null : c;
    }))).filter(Boolean);
    pendingDel = (await Promise.all(pendingDel.map(async (u) => {
      const r = await fetchLive(u, o);
      last.set(u, { status: r.status, error: r.error });
      if (r.status === 404 || r.status === 410) { submitDeleted.push(u); return null; }
      return u;
    }))).filter(Boolean);
    if (keyOk && !pending.length && !pendingDel.length) break;
  }
  const dropped = [];
  for (const c of pending) {
    const l = last.get(c.url) || {};
    dropped.push({ url: c.url, reason: l.status === 200 ? "live page is identical to the previous deploy, so it did not change" : `not live (HTTP ${l.status || "no response"}${l.error ? ", " + l.error : ""})` });
  }
  for (const u of pendingDel) dropped.push({ url: u, reason: `deleted URL still answers HTTP ${(last.get(u) || {}).status || "no response"}, so it was not submitted` });
  return { keyOk, submit: submit.sort(), submitDeleted: submitDeleted.sort(), dropped };
}

// ---------- submission ----------
const MEANING = {
  200: "accepted",
  202: "accepted, key validation pending",
  400: "bad request (invalid format)",
  403: "key could not be verified (key file not reachable or does not match)",
  422: "URLs do not belong to the host or the key does not match",
  429: "too many requests",
};

async function postOnce(cfg, urlList, endpoint) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8", "user-agent": UA },
    body: JSON.stringify({ host: cfg.host, key: cfg.key, keyLocation: cfg.keyLocation, urlList }),
    signal: AbortSignal.timeout(15000),
  });
  const body = (await res.text()).slice(0, 200).replace(/\s+/g, " ").trim();
  return { status: res.status, body, retryAfter: Number(res.headers.get("retry-after")) || 0 };
}

// Returns one result per request: { count, ok, status, attempts, detail }. Never throws.
async function submit(cfg, urls, o = {}) {
  const endpoint = o.endpoint || ENDPOINT, results = [], baseDelay = o.retryDelayMs ?? 2000;
  const list = [...new Set(urls)];
  for (const u of list) if (new URL(u).host !== cfg.host) throw new Error("refusing to submit a URL outside " + cfg.host + ": " + u);
  for (let i = 0; i < list.length; i += MAX_URLS_PER_REQUEST) {
    const chunk = list.slice(i, i + MAX_URLS_PER_REQUEST);
    if (o.dryRun) { log(`Dry run: would POST ${chunk.length} URLs to ${endpoint}`); results.push({ count: chunk.length, ok: true, status: "dry-run", attempts: 0, detail: "dry run" }); continue; }
    let r = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { r = await postOnce(cfg, chunk, endpoint); r.attempts = attempt; } catch (e) { r = { status: 0, body: msg(e), attempts: attempt }; }
      const ok = r.status === 200 || r.status === 202;
      const retry = !ok && (r.status === 0 || r.status === 429 || r.status >= 500);
      log(`POST ${endpoint}: ${chunk.length} URLs, attempt ${attempt}, HTTP ${r.status || "no response"}${MEANING[r.status] ? " (" + MEANING[r.status] + ")" : ""}${r.body ? ", " + r.body : ""}`);
      if (ok || !retry || attempt === 3) break;
      await sleep(Math.min(r.retryAfter ? r.retryAfter * 1000 : baseDelay * attempt * attempt, 30000));
    }
    results.push({ count: chunk.length, ok: r.status === 200 || r.status === 202, status: r.status, attempts: r.attempts, detail: MEANING[r.status] || r.body });
  }
  return results;
}

// ---------- hooks (called by index.js) ----------
let memory = null;
const stateFile = (env) => path.join(os.tmpdir(), `indexnow-plan-${env.DEPLOY_ID || "local"}.json`);

function gate(env) {
  if (env.INDEXNOW_DISABLE === "1") return { run: false, reason: "INDEXNOW_DISABLE is set" };
  if (env.CONTEXT !== "production") return { run: false, reason: `this is a ${env.CONTEXT || "non-production"} build, only production deploys are submitted` };
  return { run: true };
}

async function runPostBuild(ctx) {
  const env = ctx.env || process.env, g = gate(env);
  memory = null;
  if (!g.run) { log("Skipped: " + g.reason + "."); return null; }
  try {
    const cfg = loadConfig(ctx.root, ctx.cfgOpts);
    const built = readBuilt(ctx.publishDir, cfg);
    const keyFile = path.join(ctx.publishDir, cfg.key + ".txt");
    if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, "utf8").trim() !== cfg.key) throw new Error(`${cfg.key}.txt is missing from the build output or does not contain the key`);
    log(`${built.pages.length} canonical indexable URLs found in the built sitemap.`);
    for (const x of built.excluded) log(`Excluded ${x.url}: ${x.reason}`);
    const baseline = await snapshotLive(cfg, built, ctx.opts);
    const plan = makePlan(cfg, built, baseline, { forceAll: env.INDEXNOW_FORCE_ALL === "1" });
    log(plan.mode === "incremental"
      ? `Incremental deploy: ${plan.candidates.filter((c) => c.kind === "new").length} new, ${plan.candidates.filter((c) => c.kind !== "new").length} changed or unverified, ${plan.deleted.length} deleted, ${plan.unchanged} unchanged.`
      : `${plan.mode === "initial" ? "Initial launch (the key file is not live yet)" : "Forced submission"}: all ${plan.candidates.length} URLs will be submitted once the deploy is live.`);
    memory = { cfg, plan };
    try { fs.writeFileSync(stateFile(env), JSON.stringify(memory)); } catch { /* the in-memory copy is enough */ }
    return memory;
  } catch (e) {
    warn(`Could not prepare the submission: ${msg(e)}. The deployment is not affected.`);
    return null;
  }
}

async function runSuccess(ctx) {
  const env = ctx.env || process.env, g = gate(env);
  if (!g.run) { log("Skipped: " + g.reason + "."); return { summary: null }; }
  let st = memory;
  try { if (!st && fs.existsSync(stateFile(env))) st = JSON.parse(fs.readFileSync(stateFile(env), "utf8")); } catch { st = null; }
  try { fs.rmSync(stateFile(env), { force: true }); } catch { /* ignore */ }
  memory = null;
  if (!st) { warn("No submission plan is available because the pre-deploy step did not complete. Nothing was submitted."); return { summary: "Nothing submitted: no plan was prepared. See the deploy log." }; }
  try {
    const { cfg, plan } = st;
    if (!plan.candidates.length && !plan.deleted.length) { log("No new, changed or deleted URLs. Nothing to submit."); return { summary: "No new, changed or deleted URLs. Nothing submitted." }; }
    const c = await confirmLive(cfg, plan, ctx.opts);
    for (const d of c.dropped) warn(`Not submitted: ${d.url} (${d.reason})`);
    if (!c.keyOk) {
      warn(`The key file is not reachable at ${cfg.keyLocation}. Nothing was submitted. Once it is reachable, run "node tools/indexnow.mjs --submit-all" to submit all URLs.`);
      return { summary: "Nothing submitted: the key file is not reachable on the live site yet. See the deploy log." };
    }
    const urls = [...c.submit, ...c.submitDeleted];
    if (!urls.length) { log("Nothing to submit after checking the live site."); return { summary: "Nothing to submit after checking the live site." }; }
    log(`Submitting ${urls.length} URLs (${plan.mode}): ${c.submit.length} new or changed, ${c.submitDeleted.length} deleted.`);
    for (const u of urls) log("  " + u);
    const results = await submit(cfg, urls, { ...ctx.opts, dryRun: env.INDEXNOW_DRY_RUN === "1" });
    const bad = results.filter((r) => !r.ok);
    if (bad.length) { warn(`IndexNow did not accept ${bad.reduce((n, r) => n + r.count, 0)} URLs (HTTP ${bad.map((r) => r.status || "no response").join(", ")}). The deployment is not affected. Run "node tools/indexnow.mjs --submit-all" to retry.`); return { summary: `Submission failed (HTTP ${bad[0].status || "no response"}). The site is live and unaffected. See the deploy log.` }; }
    log("Submission complete.");
    return { summary: `Submitted ${urls.length} URLs to IndexNow (${plan.mode}).${c.dropped.length ? ` ${c.dropped.length} not submitted, see the deploy log.` : ""}` };
  } catch (e) {
    warn(`Submission failed: ${msg(e)}. The deployment is not affected.`);
    return { summary: "Submission failed. The site is live and unaffected. See the deploy log." };
  }
}

module.exports = { KEY_RE, ENDPOINT, loadConfig, readBuilt, hashHtml, fetchLive, snapshotLive, makePlan, confirmLive, submit, gate, runPostBuild, runSuccess, log, warn };
