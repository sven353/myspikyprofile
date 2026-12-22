// Round 2 (21 Dec 2026): tests for the public free sessions. Run: node tools/test-events.mjs
// Builds with a controlled clock (COMMUNITY_NOW) and checks the generated HTML. Needs no network.
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import assert from "node:assert/strict"; import path from "node:path"; import os from "node:os";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), EVF = ROOT + "/src/content/community-events.json";
const orig = fs.readFileSync(EVF, "utf8"), cfgF = ROOT + "/site.config.json", origCfg = fs.readFileSync(cfgF, "utf8");
let pass = 0, fail = 0;
const test = (n, f) => { try { f(); pass++; console.log("  ok  ", n); } catch (e) { fail++; console.log("  FAIL", n, "\n      ", String(e.message).split("\n")[0]); } };
const build = (now, json) => { fs.writeFileSync(EVF, json ?? orig); try { return execFileSync("node", ["tools/build.mjs"], { cwd: ROOT, env: { ...process.env, ...(now ? { COMMUNITY_NOW: now } : {}) }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return "BUILD FAILED: " + (e.stderr || e.message); } };
const page = (r) => fs.readFileSync(ROOT + "/public" + r + "index.html", "utf8");
const data = JSON.parse(orig);
try {
  // DRAFT: backend false, no function or analytics calls, events still render
  test("config is DRAFT-safe (backend false)", () => assert.equal(JSON.parse(origCfg).community.backend, false));
  let out = build("2026-12-22T00:00:00Z");
  test("upcoming: build passes and three cards render with backend false", () => { assert.match(out, /All release checks passed/); const h = page("/community/events/"); assert.equal((h.match(/<li class="cm-evc/g) || []).length, 3); assert.match(h, /Register free on Maven/); });
  test("cards are sorted by start date", () => { const h = page("/community/events/"), a = h.indexOf("13 January 2027"), b = h.indexOf("21 January 2027"), c = h.indexOf("25 January 2027"); assert.ok(a > 0 && a < b && b < c); });
  test("Barcelona and New York times are both shown", () => { const h = page("/community/events/"); assert.match(h, /17:00–18:00 CET \/ 11:00–12:00 EST/); assert.match(h, /18:00–19:00 CET \/ 12:00–13:00 EST/); });
  test("registration links go to maven.com and are external-safe", () => { const h = page("/community/events/"); const l = [...h.matchAll(/href="(https:\/\/maven\.com[^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(l).size, 3); assert.match(h, /rel="[^"]*noopener/); });
  test("LinkedIn IDs are not rendered anywhere (pending, unmapped)", () => { for (const f of ["/community/events/", "/community/"]) assert.ok(!/linkedin\.com\/events|754001/.test(page(f))); });
  test("detail pages exist, canonical, with Event JSON-LD (virtual, free, offsets)", () => { for (const e of data.events) { const h = page(`/community/events/${e.slug}/`); assert.ok(h.includes(`<link rel="canonical" href="https://myspikyprofile.com/community/events/${e.slug}/">`)); const ld = JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1])["@graph"].find((n) => n["@type"] === "Event"); assert.equal(ld.startDate, e.start); assert.equal(ld.location["@type"], "VirtualLocation"); assert.equal(ld.location.url, e.url); assert.equal(ld.offers.price, "0"); assert.equal(ld.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode"); } });
  test("sitemap lists the three detail pages", () => { const sm = fs.readFileSync(ROOT + "/public/sitemap.xml", "utf8"); for (const e of data.events) assert.ok(sm.includes(`/community/events/${e.slug}/`)); });
  test("events list has ItemList and exact title and description", () => { const h = page("/community/events/"); assert.ok(h.includes('"@type":"ItemList"')); assert.ok(h.includes("<title>Neurodivergence Events &amp; Spiky Circles | My Spiky Profile</title>")); assert.ok(h.includes("Explore free online sessions on ADHD, cognitive strengths, energy and masking, plus our planned Spiky Circles. See dates, hosts and registration links.")); });
  test("DRAFT pages make no function or analytics reference and have no checkout control", () => { for (const f of ["/community/", "/community/events/", "/community/founding-members/"]) { const h = page(f); assert.ok(!/\.netlify\/functions/.test(h)); for (const b of h.match(/<button[^>]*data-cm-choose[^>]*>/g) || []) assert.ok(/\bhidden\b/.test(b), "visible purchase control: " + b); } });
  test("detail pages: exact title and description from the brief, one H1, event art as og:image", () => {
    const want = { "adhd-leadership-master-your-energy-not-your-time": ["ADHD &amp; Leadership: Master Your Energy, Not Your Time | My Spiky Profile", "Free online session on 13 January 2027 with Dr. Sven Mulfinger. Explore energy, recovery and working conditions. Register on Maven."], "adhd-neurodivergence-discover-your-spiky-profile": ["ADHD &amp; Neurodivergence: Discover Your Spiky Profile | My Spiky Profile", "Free online session on 21 January 2027 with Dr. Sven Mulfinger. Explore cognitive peaks, valleys and supportive conditions. Register on Maven."], "adhd-in-women-the-hidden-cost-of-high-performance": ["ADHD in Women: The Hidden Cost of High Performance | My Spiky Profile", "Free online session on 25 January 2027 with Dr. Sven Mulfinger. Explore masking, effort and sustainable ways of working. Register on Maven."] };
    for (const [sl, [t, d]] of Object.entries(want)) { const h = page(`/community/events/${sl}/`); assert.ok(h.includes(`<title>${t}</title>`), "title " + sl); assert.ok(h.includes(d), "description " + sl); assert.equal((h.match(/<h1[ >]/g) || []).length, 1); assert.ok(h.includes(`/assets/img/social/event-${sl}.png`), "og image " + sl); }
  });
  test("cards show a cover image with width, height and alt, no hotlinking", () => { const h = page("/community/events/"); const imgs = h.match(/<img class="cm-evc-img"[^>]*>/g) || []; assert.equal(imgs.length, 3); for (const i of imgs) { assert.match(i, /width="800" height="450"/); assert.match(i, /alt="Cover art/); assert.match(i, /src="\/assets\//); } });
  test("every card carries timestamps for the local status refresh (no network code in it)", () => { const h = page("/community/events/"); assert.equal((h.match(/data-start="2027-01-\d\dT/g) || []).length, 3); const js = fs.readFileSync(ROOT + "/public/assets/js/community.js", "utf8"); const blk = js.slice(js.indexOf("Final iteration")); assert.ok(!/analytics|gtag|sendBeacon/.test(blk)); });
  test("CSP no longer blocks form submission (form-action self)", () => assert.match(fs.readFileSync(ROOT + "/netlify.toml", "utf8"), /form-action 'self'/));
  // timezone boundary: 17:59 CET is still upcoming, 18:00 CET is past
  out = build("2027-01-13T16:59:59Z");
  test("boundary: one second before the end the first session is upcoming", () => { const h = page("/community/events/"); assert.ok(/data-ev-pastwrap hidden/.test(h)); });
  out = build("2027-01-13T17:00:00Z");
  test("boundary: at the end instant (18:00 CET) the first session moves to past", () => { const h = page("/community/events/"); assert.ok(!/data-ev-pastwrap hidden/.test(h)); assert.equal((h.match(/is-past/g) || []).length, 1); assert.match(h, /This session has taken place/); });
  out = build("2027-02-01T00:00:00Z");
  test("all past: no empty-state above, past list shows, no register button, no replay invented", () => { const h = page("/community/events/"); assert.ok(h.includes("No public sessions are scheduled")); assert.equal((h.match(/is-past/g) || []).length, 3); assert.ok(!/data-ev-register/.test(h)); assert.ok(!/replay/i.test(h)); });
  // cancelled and rescheduled
  const d2 = JSON.parse(orig); d2.events[0].status = "cancelled"; d2.events[0].note = "Cancelled by the host."; d2.events[1].status = "rescheduled";
  out = build("2026-12-22T00:00:00Z", JSON.stringify(d2));
  test("cancelled and rescheduled are explicit; cancelled has no register button", () => { const h = page("/community/events/"); assert.match(h, /<strong>Cancelled\.<\/strong> Cancelled by the host\./); assert.match(h, /<strong>Rescheduled\.<\/strong>/); assert.equal((h.match(/data-ev-register/g) || []).length, 2); const dp = page(`/community/events/${d2.events[0].slug}/`); assert.ok(dp.includes("EventCancelled")); });
  // past detail page: no offers, no register button, Past session
  out = build("2027-02-01T00:00:00Z");
  test("past detail page: Past session, no register button, no offers, past title", () => { const h = page(`/community/events/${data.events[0].slug}/`); assert.ok(h.includes("<title>Past session: ")); assert.ok(!/Register free on Maven/.test(h)); const ld = JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1])["@graph"].find((n) => n["@type"] === "Event"); assert.equal(ld.offers, undefined); assert.equal(ld.endDate, data.events[0].end); });
  // contact form gate
  const cfg = JSON.parse(origCfg); cfg.community.contactForm = false; fs.writeFileSync(cfgF, JSON.stringify(cfg, null, 2));
  out = build("2026-12-22T00:00:00Z");
  test("form disabled at build time: no form markup, no thanks page, no submission endpoint, LinkedIn fallback", () => { const h = page("/impact/"); assert.ok(!/<form|data-netlify|name="contribute-cause"/.test(h)); assert.ok(h.includes("Connect with Dr. Sven Mulfinger on")); assert.ok(!fs.existsSync(ROOT + "/public/impact/thanks")); assert.ok(!/contact form/.test(page("/privacy/").replace(/no forms/g, ""))); });
  fs.writeFileSync(cfgF, origCfg);
  out = build("2026-12-22T00:00:00Z");
  test("form enabled: honeypot, optional name and type, required email and message, privacy tick", () => { const h = page("/impact/"); assert.match(h, /netlify-honeypot="company"/); assert.match(h, /id="cc-email"[^>]*required/); assert.match(h, /id="cc-msg"[^>]*required/); assert.ok(!/id="cc-name"[^>]*required/.test(h)); assert.ok(!/<select[^>]*required/.test(h)); assert.match(h, /maxlength="1500"/); assert.ok(!/ld\+json[^<]*thanks/.test(h)); const sm = fs.readFileSync(ROOT + "/public/sitemap.xml", "utf8"); assert.ok(!sm.includes("/impact/thanks/")); assert.match(page("/impact/thanks/"), /noindex/); });
  // empty
  out = build("2026-12-22T00:00:00Z", JSON.stringify({ events: [], pending: [] }));
  test("empty: honest empty state, no detail pages, build passes", () => { assert.match(out, /All release checks passed/); assert.ok(page("/community/events/").includes("No public sessions are scheduled")); assert.ok(!fs.existsSync(ROOT + "/public/community/events/" + data.events[0].slug)); });
  // validation
  const d3 = JSON.parse(orig); delete d3.events[2].end;
  out = build(null, JSON.stringify(d3));
  test("build fails when a required field is missing", () => assert.match(out, /BUILD FAILED[\s\S]*missing "end"/));
  const d4 = JSON.parse(orig); d4.events[0].url = "http://example.com/x";
  out = build(null, JSON.stringify(d4));
  test("build fails on a non-https registration link", () => assert.match(out, /BUILD FAILED[\s\S]*https/));
} finally { fs.writeFileSync(EVF, orig); fs.writeFileSync(cfgF, origCfg); execFileSync("node", ["tools/build.mjs"], { cwd: ROOT, stdio: "ignore" }); }
console.log(`events tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
