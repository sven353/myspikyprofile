// Minimal Stripe client over fetch. Only creates hosted Checkout Sessions with a server-side fixed Price ID.
// No card data and no personal data is sent. The reference is an opaque random string.
export function createStripe(env, fetchImpl = fetch) {
  return {
    async createSession({ priceId, ref, tier, successUrl, cancelUrl, expiresAt }) {
      const f = new URLSearchParams();
      f.set("mode", "payment"); f.set("line_items[0][price]", priceId); f.set("line_items[0][quantity]", "1");
      f.set("success_url", successUrl); f.set("cancel_url", cancelUrl); f.set("client_reference_id", ref);
      f.set("metadata[ref]", ref); f.set("metadata[tier]", tier); f.set("payment_intent_data[metadata][ref]", ref);
      f.set("expires_at", String(expiresAt)); f.set("submit_type", "pay");
      const r = await fetchImpl("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "content-type": "application/x-www-form-urlencoded", "idempotency-key": `cm-${ref}` }, body: f });
      if (!r.ok) throw new Error(`stripe ${r.status}`);
      const j = await r.json(); if (!j.id || !j.url) throw new Error("stripe response"); return { id: j.id, url: j.url };
    },
  };
}
