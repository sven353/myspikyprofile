// Community server tests (no network, no database): modes, validation, signature, idempotency, replay, mismatch, refund.
// The SQL functions are tested separately against a local Postgres: node tools/test-community-sql.mjs
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createHandlers, verifyStripeSignature, getMode, TIERS } from "../netlify/community-lib/lib.mjs";
import { TIERS as SITE_TIERS, CAP, GROSS } from "./community.mjs";

let passed = 0;
const t = async (name, fn) => { try { await fn(); passed++; } catch (e) { console.error("FAIL " + name + "\n", e); process.exitCode = 1; } };

// Site copy and server constants must agree.
await t("caps and prices match the page copy", () => {
  for (const s of SITE_TIERS) { assert.equal(TIERS[s.slug].cap, s.places); assert.equal(TIERS[s.slug].priceCents, s.eur * 100); }
  assert.equal(CAP, 101); assert.equal(GROSS, 37750);
});

// In-memory store with the same semantics as the SQL functions.
function memStore() {
  const orders = [], events = new Set(), interest = [], outbox = [];
  const live = (o, nowMs) => o.state === "paid" || (o.state === "reserved" && o.hold > nowMs);
  const s = {
    orders, interest, outbox, clock: () => Date.now(),
    async reserve({ tier, test, ref, holdMinutes }) {
      const used = orders.filter((o) => o.tier === tier && o.test === test && live(o, s.clock())).length;
      if (used >= TIERS[tier].cap) return null;
      orders.push({ ref, tier, test, state: "reserved", amount: TIERS[tier].priceCents, currency: "eur", hold: s.clock() + holdMinutes * 60000 }); return ref;
    },
    async setSession(ref, id) { const o = orders.find((x) => x.ref === ref && x.state === "reserved"); if (o) o.session = id; return !!o; },
    async cancelRef(ref) { const o = orders.find((x) => x.ref === ref && x.state === "reserved"); if (o) o.state = "cancelled"; },
    async fulfil({ session, ref, amount, currency, paymentIntent, email }) {
      const o = orders.find((x) => x.ref === ref); if (!o) return "unknown";
      if (o.state === "paid" || o.state === "refunded") return "duplicate";
      if (o.session !== session || o.amount !== amount || o.currency !== String(currency).toLowerCase()) { o.state = "quarantined"; return "quarantined"; }
      const used = orders.filter((x) => x !== o && x.tier === o.tier && x.test === o.test && live(x, s.clock())).length;
      if ((o.state !== "reserved" || o.hold <= s.clock()) && used >= TIERS[o.tier].cap) { o.state = "needs_refund"; return "needs_refund"; }
      Object.assign(o, { state: "paid", pi: paymentIntent, email }); if (!outbox.includes(o.ref)) outbox.push(o.ref); return "paid";
    },
    async release(session) { const o = orders.find((x) => x.session === session && x.state === "reserved"); if (o) o.state = "expired"; },
    async refund(pi) { const o = orders.find((x) => x.pi === pi && (x.state === "paid" || x.state === "needs_refund")); if (o) o.state = "refunded"; },
    async recordEvent(id) { if (events.has(id)) return false; events.add(id); return true; },
    async forgetEvent(id) { events.delete(id); },
    async counters(test) {
      return { tiers: Object.keys(TIERS).map((slug) => ({ slug, confirmed: orders.filter((o) => o.tier === slug && o.test === test && o.state === "paid").length, held: orders.filter((o) => o.tier === slug && o.test === test && o.state === "reserved" && o.hold > s.clock()).length })),
        netPaidCents: orders.filter((o) => o.test === test && o.state === "paid").reduce((n, o) => n + o.amount, 0), asOf: new Date().toISOString() };
    },
    async orderState(ref) { const o = orders.find((x) => x.ref === ref); return o ? (o.state === "paid" ? "confirmed" : o.state === "reserved" ? "pending" : "other") : null; },
    async addInterest(r) { interest.push(r); },
  };
  return s;
}

const SECRET = "whsec_test_secret";
const baseEnv = { SITE_URL: "https://myspikyprofile.com", STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: SECRET, STRIPE_PRICE_MEMBER: "price_m", STRIPE_PRICE_PATRON: "price_p", STRIPE_PRICE_CHAMPION: "price_c" };
let sessionN = 0;
const fakeStripe = (calls = []) => ({ async createSession(a) { calls.push(a); return { id: "cs_" + ++sessionN, url: "https://checkout.stripe.com/c/pay/cs_" + sessionN }; } });
const make = (env = {}, store = memStore(), stripe = fakeStripe()) => { const h = createHandlers({ env: { ...baseEnv, ...env }, store, stripe, log: () => {}, limits: { checkout: 1000 } }); return { h, store }; };
const post = (url, body, headers = {}) => new Request("https://myspikyprofile.com" + url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const get = (url) => new Request("https://myspikyprofile.com" + url);
const sign = (raw, secret = SECRET, ts = Math.floor(Date.now() / 1000)) => `t=${ts},v1=${createHmac("sha256", secret).update(`${ts}.${raw}`).digest("hex")}`;
const hook = (h, ev, opts = {}) => { const raw = JSON.stringify(ev); return h.webhook(post("/.netlify/functions/community-webhook", raw, { "stripe-signature": opts.sig ?? sign(raw) })); };
const completed = (o, extra = {}) => ({ id: "evt_" + Math.random().toString(36).slice(2), type: "checkout.session.completed", livemode: false, data: { object: { id: o.session, client_reference_id: o.ref, payment_status: "paid", amount_total: o.amount, currency: "eur", payment_intent: "pi_" + o.ref, customer_details: { email: "m@example.com" }, ...extra } } });
const buy = async (h, tier = "member") => { const r = await h.checkout(post("/c", { tier, termsAccepted: true })); return r; };

await t("mode defaults to DRAFT and unknown values fall back to DRAFT", () => { assert.equal(getMode({}), "DRAFT"); assert.equal(getMode({ COMMUNITY_MODE: "bogus" }), "DRAFT"); assert.equal(getMode({ COMMUNITY_MODE: "live" }), "LIVE"); });

await t("DRAFT: status exposes only the mode, checkout is refused, webhook is ignored", async () => {
  const { h, store } = make();
  assert.deepEqual(await (await h.status(get("/s"))).json(), { mode: "DRAFT" });
  assert.equal((await buy(h)).status, 409); assert.equal(store.orders.length, 0);
  const raw = JSON.stringify({ id: "e1", type: "checkout.session.completed", data: { object: {} } });
  assert.equal((await h.webhook(post("/w", raw, { "stripe-signature": sign(raw) }))).status, 200);
});

await t("PAUSED and CLOSED refuse checkout and show no counters", async () => {
  for (const m of ["PAUSED", "CLOSED"]) { const { h } = make({ COMMUNITY_MODE: m }); assert.deepEqual(await (await h.status(get("/s"))).json(), { mode: m }); assert.equal((await buy(h)).status, 409); }
});

await t("TEST: checkout validates input and uses the server price ID", async () => {
  const calls = []; const { h, store } = make({ COMMUNITY_MODE: "TEST" }, memStore(), fakeStripe(calls));
  assert.equal((await h.checkout(post("/c", { tier: "free", termsAccepted: true }))).status, 400);
  assert.equal((await h.checkout(post("/c", { tier: "member" }))).status, 400);
  assert.equal((await h.checkout(post("/c", { tier: "member", termsAccepted: true, priceCents: 1 }))).status, 200);
  assert.equal(calls[0].priceId, "price_m"); assert.equal(store.orders[0].amount, 25000); assert.ok(store.orders[0].test);
  assert.equal((await h.checkout(post("/c", { tier: "member", termsAccepted: true }, { origin: "https://evil.example" }))).status, 403);
  assert.equal((await h.checkout(new Request("https://myspikyprofile.com/c", { method: "POST", body: "{not json" }))).status, 400);
});

await t("checkout fails closed without a price ID and releases the place when Stripe fails", async () => {
  const { h } = make({ COMMUNITY_MODE: "TEST", STRIPE_PRICE_PATRON: "" }); assert.equal((await buy(h, "patron")).status, 503);
  const store = memStore(); const bad = { async createSession() { throw new Error("down"); } };
  const m = make({ COMMUNITY_MODE: "TEST" }, store, bad); assert.equal((await buy(m.h)).status, 502); assert.equal(store.orders[0].state, "cancelled");
});

await t("last-slot: the 11th champion is refused, holds count, expiry frees the place", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store);
  for (let i = 0; i < 10; i++) assert.equal((await buy(h, "champion")).status, 200);
  assert.equal((await buy(h, "champion")).status, 409);
  const st = await (await h.status(get("/s"))).json(); assert.equal(st.tiers.find((x) => x.slug === "champion").available, 0);
  const t0 = Date.now(); store.clock = () => t0 + 32 * 60000; // holds expire
  assert.equal((await buy(h, "champion")).status, 200);
});

await t("concurrent purchases of the last slot allow exactly one", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store);
  for (let i = 0; i < 9; i++) await buy(h, "champion");
  const rs = await Promise.all(Array.from({ length: 20 }, () => buy(h, "champion")));
  assert.equal(rs.filter((r) => r.status === 200).length, 1);
});

await t("webhook: bad, missing, stale and wrong-secret signatures are rejected", async () => {
  const { h } = make({ COMMUNITY_MODE: "TEST" }); const raw = "{}";
  for (const sig of [undefined, "garbage", sign(raw, "other"), sign(raw, SECRET, Math.floor(Date.now() / 1000) - 3600)]) assert.equal((await h.webhook(post("/w", raw, sig ? { "stripe-signature": sig } : {}))).status, 400);
  assert.equal(verifyStripeSignature(raw, sign(raw), SECRET, Math.floor(Date.now() / 1000)), true);
  assert.equal(verifyStripeSignature(raw + " ", sign(raw), SECRET, Math.floor(Date.now() / 1000)), false);
});

await t("webhook: payment confirms once, replay and duplicates change nothing, return page only reads state", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store); await buy(h); const o = store.orders[0];
  const first = await (await h.order(get("/o?ref=" + o.ref))).json(); assert.equal(first.state, "pending");
  const ev = completed(o); assert.equal((await hook(h, ev)).status, 200);
  assert.equal((await (await h.order(get("/o?ref=" + o.ref))).json()).state, "confirmed");
  assert.equal((await (await hook(h, ev)).json()).duplicate, true); // exact replay
  await hook(h, completed(o)); // same payment, new event id
  assert.equal(store.outbox.length, 1); assert.equal(store.orders.filter((x) => x.state === "paid").length, 1);
});

await t("webhook: amount, currency, session and unknown ref mismatches are quarantined, never paid", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store);
  for (const extra of [{ amount_total: 100 }, { currency: "usd" }, { id: "cs_other" }]) { await buy(h); const o = store.orders.at(-1); o.session ||= "cs_x"; await hook(h, completed(o, extra)); assert.equal(o.state, "quarantined"); }
  assert.equal((await store.counters(true)).netPaidCents, 0);
  await hook(h, completed({ ref: "nope", session: "cs_z", amount: 25000 })); assert.equal(store.orders.filter((x) => x.state === "paid").length, 0);
});

await t("webhook: unpaid completion waits for async success, failure or expiry releases the place", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store); await buy(h); const o = store.orders[0];
  await hook(h, completed(o, { payment_status: "unpaid" })); assert.equal(o.state, "reserved");
  await hook(h, { ...completed(o, { payment_status: "paid" }), type: "checkout.session.async_payment_succeeded" }); assert.equal(o.state, "paid");
  await buy(h); const o2 = store.orders[1]; await hook(h, { id: "evx", type: "checkout.session.expired", data: { object: { id: o2.session } } }); assert.equal(o2.state, "expired");
});

await t("late payment after expiry is confirmed if a place is free, otherwise flagged for refund", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store);
  for (let i = 0; i < 10; i++) await buy(h, "champion"); const late = store.orders[0];
  const t0 = Date.now(); store.clock = () => t0 + 40 * 60000; // all holds expired
  for (let i = 0; i < 10; i++) await buy(h, "champion"); // ten new holds take the places
  await hook(h, completed(late)); assert.equal(late.state, "needs_refund");
  assert.equal((await store.counters(true)).netPaidCents, 0);
});

await t("refund removes the membership from the counters; partial refunds are not counted as full", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store); await buy(h); const o = store.orders[0]; await hook(h, completed(o));
  assert.equal((await store.counters(true)).netPaidCents, 25000);
  await hook(h, { id: "r0", type: "charge.refunded", data: { object: { payment_intent: o.pi, refunded: false } } }); assert.equal(o.state, "paid");
  await hook(h, { id: "r1", type: "charge.refunded", data: { object: { payment_intent: o.pi, refunded: true } } }); assert.equal(o.state, "refunded");
  assert.equal((await store.counters(true)).netPaidCents, 0);
});

await t("test and live data are separate, and a live event is ignored in TEST mode", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store); await buy(h); const o = store.orders[0];
  assert.equal((await (await hook(h, completed(o), {})).json()).ok, true);
  const ev = completed(o); ev.livemode = true; const l = make({ COMMUNITY_MODE: "TEST" }, store); assert.equal((await (await hook(l.h, ev)).json()).ignored, "livemode");
  assert.equal((await store.counters(false)).netPaidCents, 0);
});

await t("webhook processing error returns 500 so Stripe retries, then succeeds", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store); await buy(h); const o = store.orders[0];
  const real = store.fulfil; let fail = true; store.fulfil = async (a) => { if (fail) throw new Error("db"); return real(a); };
  const ev = completed(o); assert.equal((await hook(h, ev)).status, 500); fail = false; assert.equal((await hook(h, ev)).status, 200); assert.equal(o.state, "paid");
});

await t("status: TEST counters come from the store and the public payload has no personal data", async () => {
  const store = memStore(); const { h } = make({ COMMUNITY_MODE: "TEST" }, store); await buy(h); await hook(h, completed(store.orders[0]));
  const st = await (await h.status(get("/s"))).json(); assert.equal(st.counters.confirmed, 1); assert.equal(st.counters.netPaidCents, 25000);
  assert.ok(!JSON.stringify(st).includes("example.com") && !JSON.stringify(st).includes(store.orders[0].ref));
  const down = make({ COMMUNITY_MODE: "TEST" }, { counters: async () => { throw new Error("x"); } }); assert.equal((await down.h.status(get("/s"))).status, 503);
});

await t("interest: honeypot, validation, topic whitelist, idea field off by default", async () => {
  const store = memStore(); const { h } = make({}, store); const base = { email: "A@Example.com", contactPermission: true, context: "founding", topics: ["peer", "<script>"], language: "xx", newsletter: false, idea: "secret idea" };
  assert.equal((await h.interest(post("/i", { ...base, company: "spam" }))).status, 200); assert.equal(store.interest.length, 0);
  assert.equal((await h.interest(post("/i", { ...base, email: "nope" }))).status, 400);
  assert.equal((await h.interest(post("/i", { ...base, contactPermission: false }))).status, 400);
  assert.equal((await h.interest(post("/i", base))).status, 200);
  assert.deepEqual(store.interest[0].topics, ["peer"]); assert.equal(store.interest[0].language, "en"); assert.equal(store.interest[0].idea, null); assert.equal(store.interest[0].newsletter, false);
  const on = make({ COMMUNITY_IDEA_FIELD: "true" }, store); await on.h.interest(post("/i", { ...base, email: "b@example.com" })); assert.equal(store.interest.at(-1).idea, "secret idea");
  assert.equal((await h.interest(post("/i", "x".repeat(9000)))).status, 400);
  const failing = make({}, { addInterest: async () => { throw new Error("x"); } }); assert.equal((await failing.h.interest(post("/i", base))).status, 503);
});

await t("interest is rate limited per client", async () => {
  const { h } = make(); let last; for (let i = 0; i < 7; i++) last = await h.interest(post("/i", { email: "a@example.com", contactPermission: true }, { "x-nf-client-connection-ip": "1.2.3.4" })); assert.equal(last.status, 429);
});

await t("order endpoint validates the reference and answers with a state only", async () => {
  const { h } = make(); assert.equal((await h.order(get("/o?ref=short"))).status, 400); assert.equal((await h.order(get("/o"))).status, 400);
  const j = await (await h.order(get("/o?ref=" + "a".repeat(24)))).json(); assert.deepEqual(j, { state: "unknown" });
});

await t("checkout is rate limited per client by default", async () => {
  const h = createHandlers({ env: { ...baseEnv, COMMUNITY_MODE: "TEST" }, store: memStore(), stripe: fakeStripe(), log: () => {} }); let last;
  for (let i = 0; i < 12; i++) last = await h.checkout(post("/c", { tier: "member", termsAccepted: true }, { "x-nf-client-connection-ip": "9.9.9.9" })); assert.equal(last.status, 429);
});

await t("wrong methods are refused", async () => { const { h } = make({ COMMUNITY_MODE: "TEST" }); assert.equal((await h.checkout(get("/c"))).status, 405); assert.equal((await h.webhook(get("/w"))).status, 405); assert.equal((await h.status(post("/s", {}))).status, 405); });

console.log(`community tests passed: ${passed}`);
