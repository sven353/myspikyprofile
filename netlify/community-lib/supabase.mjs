// Store backed by the Supabase REST API (PostgREST RPC) using the service role key, server side only.
// All state changes run inside the SQL functions in supabase/migrations, which hold the locks.
export function createSupabaseStore(env, fetchImpl = fetch) {
  const base = String(env.SUPABASE_URL || "").replace(/\/$/, ""), key = env.SUPABASE_SERVICE_ROLE_KEY;
  async function rpc(fn, args) {
    if (!base || !key) throw new Error("store not configured");
    const r = await fetchImpl(`${base}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error(`rpc ${fn} ${r.status}`);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  return {
    reserve: ({ tier, test, ref, holdMinutes }) => rpc("cm_reserve", { p_tier: tier, p_test: test, p_ref: ref, p_hold_minutes: holdMinutes }),
    setSession: (ref, session) => rpc("cm_set_session", { p_ref: ref, p_session: session }),
    cancelRef: (ref) => rpc("cm_cancel_ref", { p_ref: ref }),
    fulfil: ({ session, ref, amount, currency, paymentIntent, email }) => rpc("cm_fulfil", { p_session: session, p_ref: ref, p_amount: amount, p_currency: currency, p_pi: paymentIntent, p_email: email }),
    release: (session, state) => rpc("cm_release", { p_session: session, p_state: state }),
    refund: (pi) => rpc("cm_refund", { p_pi: pi }),
    recordEvent: (id, type) => rpc("cm_record_event", { p_id: id, p_type: type }),
    forgetEvent: (id) => rpc("cm_forget_event", { p_id: id }),
    counters: async (test) => { const c = await rpc("cm_counters", { p_test: test }); return { tiers: c.tiers, netPaidCents: Number(c.netPaidCents), asOf: c.asOf }; },
    orderState: (ref) => rpc("cm_order_state", { p_ref: ref }),
    addInterest: ({ email, context, topics, language, newsletter, idea, notice }) => rpc("cm_add_interest", { p_email: email, p_context: context, p_topics: topics, p_language: language, p_newsletter: newsletter, p_idea: idea, p_notice: notice }),
  };
}
