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
  // timezone boundary: 17:59 CET is still upcoming, 18:00 CET is past
  out = build("2027-01-13T16:59:59Z");
  test("boundary: one second before the end the first session is upcoming", () => { const h = page("/community/events/"); assert.ok(!h.includes("Past sessions")); });
  out = build("2027-01-13T17:00:00Z");
  test("boundary: at the end instant (18:00 CET) the first session moves to past", () => { const h = page("/community/events/"); assert.ok(h.includes("Past sessions")); assert.equal((h.match(/is-past/g) || []).length, 1); assert.match(h, /This session has taken place/); });
  out = build("2027-02-01T00:00:00Z");
  test("all past: no empty-state above, past list shows, no register button, no replay invented", () => { const h = page("/community/events/"); assert.ok(h.includes("No public sessions are scheduled")); assert.equal((h.match(/is-past/g) || []).length, 3); assert.ok(!/Register free on Maven/.test(h.split("Past sessions")[0])); assert.ok(!/replay/i.test(h)); });
  // cancelled and rescheduled
  const d2 = JSON.parse(orig); d2.events[0].status = "cancelled"; d2.events[0].note = "Cancelled by the host."; d2.events[1].status = "rescheduled";
  out = build("2026-12-22T00:00:00Z", JSON.stringify(d2));
  test("cancelled and rescheduled are explicit; cancelled has no register button", () => { const h = page("/community/events/"); assert.match(h, /<strong>Cancelled\.<\/strong> Cancelled by the host\./); assert.match(h, /<strong>Rescheduled\.<\/strong>/); assert.equal((h.match(/Register free on Maven/g) || []).length, 2); const dp = page(`/community/events/${d2.events[0].slug}/`); assert.ok(dp.includes("EventCancelled")); });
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
