// Tests the migration against a throwaway local Postgres (never Supabase). Skipped when Postgres is not installed.
// Run locally: node tools/test-community-sql.mjs. Not part of npm test, so routine GitHub checks stay light.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const bin = ["/usr/lib/postgresql/16/bin", "/usr/lib/postgresql/15/bin", "/usr/lib/postgresql/17/bin"].find((d) => existsSync(join(d, "initdb")));
if (!bin) { console.log("community SQL tests skipped: no local Postgres"); process.exit(0); }
const DIR = "/tmp/cmpg", PORT = "54329", SOCK = "/tmp";
const asPg = (cmd, args, opts = {}) => (process.getuid() === 0 ? spawnSync("runuser", ["-u", "postgres", "--", cmd, ...args], { encoding: "utf8", ...opts }) : spawnSync(cmd, args, { encoding: "utf8", ...opts }));
const sql = (q, db = "cm") => { const r = asPg(join(bin, "psql"), ["-h", SOCK, "-p", PORT, "-d", db, "-tAX", "-v", "ON_ERROR_STOP=1", "-c", q]); if (r.status !== 0) throw new Error(r.stderr); return r.stdout.trim(); };
rmSync(DIR, { recursive: true, force: true });
let r = asPg(join(bin, "initdb"), ["-D", DIR, "-A", "trust", "-U", "postgres"]); assert.equal(r.status, 0, r.stderr);
r = asPg(join(bin, "pg_ctl"), ["-D", DIR, "-o", `-p ${PORT} -k ${SOCK} -c listen_addresses=`, "-w", "-l", "/tmp/cmpg.log", "start"]); assert.equal(r.status, 0, r.stderr);
let passed = 0; const t = (n, f) => { try { f(); passed++; } catch (e) { console.error("FAIL " + n + "\n", e); process.exitCode = 1; } };
try {
  sql("create database cm", "postgres");
  sql("create role anon nologin; create role service_role nologin;");
  const mig = readFileSync(new URL("../supabase/migrations/20261221000000_community_founding.sql", import.meta.url), "utf8");
  const ap = asPg(join(bin, "psql"), ["-h", SOCK, "-p", PORT, "-d", "cm", "-v", "ON_ERROR_STOP=1", "-q"], { input: mig }); assert.equal(ap.status, 0, ap.stderr);
  const res = (tier, test, ref) => sql(`select coalesce(cm_reserve('${tier}', ${test}, '${ref}', 31), 'FULL')`);

  t("seeded caps and prices", () => assert.equal(sql("select string_agg(tier||':'||cap||':'||price_cents, ',' order by price_cents) from cm_tiers"), "member:71:25000,patron:20:50000,champion:10:100000"));
  t("sum of caps is 101 and gross is 37750 euros", () => assert.equal(sql("select sum(cap)||':'||sum(cap*price_cents) from cm_tiers"), "101:3775000"));
  t("11th champion is refused, other tiers unaffected", () => {
    for (let i = 1; i <= 10; i++) assert.notEqual(res("champion", true, "c" + i), "FULL");
    assert.equal(res("champion", true, "c11"), "FULL"); assert.notEqual(res("patron", true, "p1"), "FULL");
  });
  t("test and live pools are independent", () => assert.notEqual(res("champion", false, "live1"), "FULL"));
  t("expired holds free the place", () => { sql("update cm_orders set hold_until = now() - interval '1 minute' where ref = 'c1'"); assert.notEqual(res("champion", true, "c12"), "FULL"); assert.equal(res("champion", true, "c13"), "FULL"); });
  t("invalid tier is refused", () => assert.equal(sql("select coalesce(cm_reserve('free', true, 'x1', 31), 'FULL')"), "FULL"));

  // Last-slot concurrency: 30 parallel sessions for the final two places of the patron tier.
  sql("delete from cm_orders where tier = 'patron'"); for (let i = 1; i <= 18; i++) res("patron", true, "pp" + i);
  const run = (i) => new Promise((ok) => { const p = spawn(process.getuid() === 0 ? "runuser" : join(bin, "psql"), [...(process.getuid() === 0 ? ["-u", "postgres", "--", join(bin, "psql")] : []), "-h", SOCK, "-p", PORT, "-d", "cm", "-tAX", "-c", `select coalesce(cm_reserve('patron', true, 'race${i}', 31), 'FULL')`]); let o = ""; p.stdout.on("data", (d) => (o += d)); p.on("close", () => ok(o.trim())); });
  const results = await Promise.all(Array.from({ length: 30 }, (_, i) => run(i)));
  t("concurrency: exactly two of 30 parallel buyers get the last two patron places", () => { assert.equal(results.filter((x) => x !== "FULL").length, 2); assert.equal(sql("select count(*) from cm_orders where tier='patron' and is_test"), "20"); });

  // Payment lifecycle.
  sql("delete from cm_orders; delete from cm_outbox; delete from cm_events;");
  const mk = (ref, tier = "member", test = true) => { res(tier, test, ref); sql(`select cm_set_session('${ref}', 'cs_${ref}')`); };
  const ful = (ref, amt = 25000, cur = "eur", sess) => sql(`select cm_fulfil('${sess ?? "cs_" + ref}', '${ref}', ${amt}, '${cur}', 'pi_${ref}', 'm@example.com')`);
  t("fulfil confirms once and is idempotent, one outbox row", () => { mk("a"); assert.equal(ful("a"), "paid"); assert.equal(ful("a"), "duplicate"); assert.equal(sql("select count(*) from cm_outbox"), "1"); });
  t("amount, currency and session mismatches are quarantined", () => {
    mk("b"); assert.equal(ful("b", 100), "quarantined"); mk("c"); assert.equal(ful("c", 25000, "usd"), "quarantined"); mk("d"); assert.equal(ful("d", 25000, "eur", "cs_other"), "quarantined");
    assert.equal(sql("select count(*) from cm_orders where state='paid'"), "1"); assert.equal(ful("nope"), "unknown");
  });
  t("counters exclude reservations, quarantine, other pool and refunds", () => {
    mk("live-a", "member", false); assert.equal(ful("live-a"), "paid"); mk("held");
    const c = JSON.parse(sql("select cm_counters(true)")); assert.equal(c.netPaidCents, 25000); assert.equal(c.tiers.find((x) => x.slug === "member").confirmed, 1); assert.equal(c.tiers.find((x) => x.slug === "member").held, 1);
    assert.equal(JSON.parse(sql("select cm_counters(false)")).netPaidCents, 25000);
    assert.equal(sql("select cm_refund('pi_a')"), "t"); assert.equal(JSON.parse(sql("select cm_counters(true)")).netPaidCents, 0); assert.equal(sql("select cm_refund('pi_a')"), "f");
  });
  t("late payment: confirmed when a place is free, needs_refund once the tier filled up meanwhile", () => {
    sql("delete from cm_outbox; delete from cm_orders"); for (let i = 1; i <= 10; i++) mk("ch" + i, "champion"); sql("update cm_orders set hold_until = now() - interval '1 minute'");
    assert.equal(ful("ch1", 100000), "paid");
    for (let i = 11; i <= 20; i++) res("champion", true, "ch" + i); // only nine places are free again
    assert.equal(sql("select count(*) from cm_orders where tier='champion' and state in ('paid','reserved') and (state='paid' or hold_until > now())"), "10");
    assert.equal(ful("ch2", 100000), "needs_refund"); assert.equal(sql("select cm_refund('pi_ch2')"), "t");
  });
  t("release by session and cancel by ref", () => { mk("r1"); assert.equal(sql("select cm_release('cs_r1','expired')"), "t"); assert.equal(sql("select state from cm_orders where ref='r1'"), "expired"); res("member", true, "r2"); assert.equal(sql("select cm_cancel_ref('r2')"), "t"); });
  t("event ids are recorded once and can be forgotten", () => { assert.equal(sql("select cm_record_event('evt_1','x')"), "t"); assert.equal(sql("select cm_record_event('evt_1','x')"), "f"); sql("select cm_forget_event('evt_1')"); assert.equal(sql("select cm_record_event('evt_1','x')"), "t"); });
  t("interest upserts per email and context and keeps consent flags", () => { sql("select cm_add_interest('A@x.com','founding','{peer}','en',false,null,'n1')"); sql("select cm_add_interest('a@x.com','founding','{peer,events}','de',true,null,'n1')"); assert.equal(sql("select count(*)||':'||bool_and(contact_permission) from cm_interest"), "1:true"); });
  t("order state is exposed as a state only", () => { mk("s1"); assert.equal(sql("select cm_order_state('s1')"), "pending"); assert.equal(ful("s1"), "paid"); assert.equal(sql("select cm_order_state('s1')"), "confirmed"); assert.equal(sql("select cm_order_state('zzz')"), ""); });
  t("RLS and grants: anon cannot read or write any table or call the functions", () => {
    for (const q of ["select * from cm_orders", "select * from cm_interest", "insert into cm_interest (email,context,contact_permission,notice_version) values ('x@y.z','general',true,'n')", "select cm_counters(true)"]) {
      const rr = asPg(join(bin, "psql"), ["-h", SOCK, "-p", PORT, "-d", "cm", "-tAX", "-c", `set role anon; ${q}`]); assert.notEqual(rr.status, 0, q);
    }
    const ok = asPg(join(bin, "psql"), ["-h", SOCK, "-p", PORT, "-d", "cm", "-tAX", "-c", "set role service_role; select cm_counters(true)"]); assert.equal(ok.status, 0, ok.stderr);
  });
  t("no personal or assessment columns beyond the documented ones", () => assert.equal(sql("select string_agg(column_name, ',' order by column_name) from information_schema.columns where table_name='cm_orders'"), "amount_cents,created_at,currency,email,hold_until,id,is_test,paid_at,ref,refunded_at,state,stripe_payment_intent,stripe_session_id,tier"));
  console.log(`community SQL tests passed: ${passed}`);
} finally { asPg(join(bin, "pg_ctl"), ["-D", DIR, "-m", "immediate", "stop"]); }
