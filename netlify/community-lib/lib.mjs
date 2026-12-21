// Community server logic (101 Different Minds). Zero dependencies. Every handler takes a standard Request and returns a Response,
// and gets its store, Stripe client, clock and environment injected, so tests run without network or database.
// DRAFT is the default mode: no checkout can start, no counter is public and nothing is charged.
import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

export const TIERS = { member: { cap: 71, priceCents: 25000 }, patron: { cap: 20, priceCents: 50000 }, champion: { cap: 10, priceCents: 100000 } };
export const MODES = ["DRAFT", "TEST", "LIVE", "PAUSED", "CLOSED"];
export const HOLD_MINUTES = 31; // Stripe requires a Checkout Session to live at least 30 minutes
const TOPICS = ["peer", "resources", "events", "access", "chapters", "other"];
const LANGS = ["en", "es", "fr", "de"];
const CONTEXTS = ["founding", "contribute", "events", "general"];
const NOTICE_VERSION = "community-2026-12-21";

export const getMode = (env) => { const m = String(env.COMMUNITY_MODE || "DRAFT").toUpperCase(); return MODES.includes(m) ? m : "DRAFT"; };
export const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...extra } });
const newRef = () => randomBytes(18).toString("base64url");

// Stripe signature: header "t=...,v1=...". HMAC SHA-256 over `${t}.${raw}`, constant-time compare, 5 minute tolerance.
export function verifyStripeSignature(raw, header, secret, nowSec, tolerance = 300) {
  if (!secret || !header) return false;
  const parts = Object.fromEntries(String(header).split(",").map((p) => { const i = p.indexOf("="); return [p.slice(0, i).trim(), p.slice(i + 1)]; }));
  const t = Number(parts.t); const sigs = String(header).split(",").filter((p) => p.trim().startsWith("v1=")).map((p) => p.trim().slice(3));
  if (!Number.isFinite(t) || !sigs.length || Math.abs(nowSec - t) > tolerance) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${raw}`).digest();
  return sigs.some((s) => { try { const b = Buffer.from(s, "hex"); return b.length === expected.length && timingSafeEqual(b, expected); } catch { return false; } });
}

// Best-effort per-instance limiter. Not a substitute for an edge rate limit (see README, Community).
function limiter(max, windowMs) {
  const hits = new Map();
  return (key, now) => {
    const arr = (hits.get(key) || []).filter((t) => now - t < windowMs); arr.push(now); hits.set(key, arr);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k);
    return arr.length <= max;
  };
}

export function createHandlers({ env, store, stripe, now = () => Date.now(), ref = newRef, log = (e) => console.log(JSON.stringify(e)), limits = {} }) {
  const site = String(env.SITE_URL || "https://myspikyprofile.com").replace(/\/$/, "");
  const mode = () => getMode(env);
  const isTest = () => mode() === "TEST";
  const ip = (req) => req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const okInterest = limiter(limits.interest ?? 5, 600000), okCheckout = limiter(limits.checkout ?? 10, 600000), okOrder = limiter(limits.order ?? 120, 600000);
  const originOk = (req) => { const o = req.headers.get("origin"); return !o || o === site; };
  const readJson = async (req, max = 8192) => { const raw = await req.text(); if (raw.length > max) return null; try { return JSON.parse(raw); } catch { return null; } };
  const methodOnly = (req, m) => (req.method === m ? null : json(405, { error: "method" }, { allow: m }));

  async function status(req) {
    const bad = methodOnly(req, "GET"); if (bad) return bad;
    const m = mode();
    if (m !== "TEST" && m !== "LIVE") return json(200, { mode: m }, { "cache-control": "public, max-age=30" });
    try {
      const c = await store.counters(m === "TEST");
      const tiers = c.tiers.map((t) => ({ slug: t.slug, cap: TIERS[t.slug].cap, priceCents: TIERS[t.slug].priceCents, available: Math.max(0, TIERS[t.slug].cap - t.confirmed - t.held) }));
      const confirmed = c.tiers.reduce((n, t) => n + t.confirmed, 0);
      return json(200, { mode: m, tiers, counters: { confirmed, netPaidCents: c.netPaidCents, asOf: c.asOf } }, { "cache-control": "public, max-age=30" });
    } catch { return json(503, { error: "unavailable" }); }
  }

  async function interest(req) {
    const bad = methodOnly(req, "POST"); if (bad) return bad;
    if (!originOk(req)) return json(403, { error: "origin" });
    if (!okInterest(ip(req), now())) return json(429, { error: "rate" });
    const b = await readJson(req); if (!b || typeof b !== "object") return json(400, { error: "invalid" });
    if (typeof b.company === "string" && b.company.trim()) return json(200, { ok: true }); // honeypot: pretend success, store nothing
    const email = String(b.email || "").trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(400, { error: "email" });
    if (b.contactPermission !== true) return json(400, { error: "permission" });
    const context = CONTEXTS.includes(b.context) ? b.context : "general";
    const topics = (Array.isArray(b.topics) ? b.topics : []).filter((t) => TOPICS.includes(t)).slice(0, TOPICS.length);
    const language = LANGS.includes(b.language) ? b.language : "en";
    const idea = env.COMMUNITY_IDEA_FIELD === "true" && typeof b.idea === "string" && b.idea.trim() ? b.idea.trim().slice(0, 1000) : null;
    try { await store.addInterest({ email, context, topics, language, newsletter: b.newsletter === true, idea, notice: NOTICE_VERSION }); return json(200, { ok: true }); }
    catch { return json(503, { error: "unavailable" }); }
  }

  async function checkout(req) {
    const bad = methodOnly(req, "POST"); if (bad) return bad;
    const m = mode();
    if (m !== "TEST" && m !== "LIVE") return json(409, { error: "closed" });
    if (!originOk(req)) return json(403, { error: "origin" });
    if (!okCheckout(ip(req), now())) return json(429, { error: "rate" });
    const b = await readJson(req); if (!b) return json(400, { error: "invalid" });
    if (!Object.prototype.hasOwnProperty.call(TIERS, b.tier) || b.termsAccepted !== true) return json(400, { error: "invalid" });
    const priceId = env[`STRIPE_PRICE_${b.tier.toUpperCase()}`];
    if (!priceId || !env.STRIPE_SECRET_KEY) return json(503, { error: "unavailable" });
    const r = ref();
    try {
      const got = await store.reserve({ tier: b.tier, test: m === "TEST", ref: r, holdMinutes: HOLD_MINUTES });
      if (!got) return json(409, { error: "unavailable" });
      try {
        const s = await stripe.createSession({ priceId, ref: r, tier: b.tier, successUrl: `${site}/community/checkout/success/?ref=${r}`, cancelUrl: `${site}/community/checkout/cancelled/`, expiresAt: Math.floor(now() / 1000) + HOLD_MINUTES * 60 });
        await store.setSession(r, s.id);
        return json(200, { url: s.url });
      } catch (e) { await store.cancelRef(r).catch(() => {}); log({ evt: "checkout_failed" }); return json(502, { error: "checkout" }); }
    } catch { return json(503, { error: "unavailable" }); }
  }

  async function order(req) {
    const bad = methodOnly(req, "GET"); if (bad) return bad;
    if (!okOrder(ip(req), now())) return json(429, { error: "rate" });
    const r = new URL(req.url).searchParams.get("ref") || "";
    if (!/^[A-Za-z0-9_-]{16,64}$/.test(r)) return json(400, { error: "invalid" });
    try { return json(200, { state: (await store.orderState(r)) || "unknown" }); } catch { return json(503, { error: "unavailable" }); }
  }

  // Payment truth comes only from here. The return page is never proof of payment.
  async function webhook(req) {
    const bad = methodOnly(req, "POST"); if (bad) return bad;
    const raw = await req.text();
    if (!verifyStripeSignature(raw, req.headers.get("stripe-signature"), env.STRIPE_WEBHOOK_SECRET, Math.floor(now() / 1000))) return json(400, { error: "signature" });
    let ev; try { ev = JSON.parse(raw); } catch { return json(400, { error: "invalid" }); }
    const m = mode();
    if (m === "DRAFT") return json(200, { ignored: "draft" });
    if ((m === "TEST" || m === "LIVE") && typeof ev.livemode === "boolean" && ev.livemode !== (m === "LIVE")) return json(200, { ignored: "livemode" });
    try {
      if (!(await store.recordEvent(ev.id, ev.type))) return json(200, { duplicate: true });
      const o = ev.data?.object || {};
      if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
        if (o.payment_status === "paid") {
          const res = await store.fulfil({ session: o.id, ref: o.client_reference_id, amount: o.amount_total, currency: o.currency, paymentIntent: typeof o.payment_intent === "string" ? o.payment_intent : null, email: o.customer_details?.email || null });
          if (res === "quarantined" || res === "needs_refund" || res === "unknown") log({ evt: "payment_attention", result: res, ref: o.client_reference_id, event: ev.id });
        }
      } else if (ev.type === "checkout.session.expired" || ev.type === "checkout.session.async_payment_failed") {
        await store.release(o.id, "expired");
      } else if (ev.type === "charge.refunded") {
        if (o.refunded === true && typeof o.payment_intent === "string") await store.refund(o.payment_intent);
        else log({ evt: "partial_refund_attention", event: ev.id });
      }
      return json(200, { ok: true });
    } catch (e) {
      await store.forgetEvent?.(ev.id).catch(() => {}); // let Stripe retry
      log({ evt: "webhook_error", event: ev.id });
      return json(500, { error: "retry" });
    }
  }

  return { status, interest, checkout, order, webhook };
}
