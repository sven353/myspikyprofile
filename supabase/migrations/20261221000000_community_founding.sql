-- 101 Different Minds: community and founding-member campaign schema.
-- STATUS: NOT APPLIED. Run only in a separate Supabase project, first in staging, after owner approval.
-- This project must hold no assessment data. There is no link to assessment IDs, scores, reports or research data.
-- Access model: RLS enabled and no policies, so the anon and authenticated roles can read and write nothing.
-- Only the Netlify Functions use the service role key, and only through the functions below.

create extension if not exists pgcrypto;

create table if not exists cm_tiers (
  tier text primary key check (tier in ('member','patron','champion')),
  cap int not null check (cap > 0),
  price_cents int not null check (price_cents > 0)
);
insert into cm_tiers (tier, cap, price_cents) values ('member', 71, 25000), ('patron', 20, 50000), ('champion', 10, 100000)
  on conflict (tier) do nothing;

create table if not exists cm_orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,                       -- opaque public reference used on the return page
  tier text not null references cm_tiers(tier),
  is_test boolean not null,
  state text not null default 'reserved' check (state in ('reserved','paid','expired','cancelled','refunded','quarantined','needs_refund')),
  amount_cents int not null,
  currency text not null default 'eur',
  stripe_session_id text unique,
  stripe_payment_intent text,
  email text,                                      -- from Stripe checkout, used only for membership communication
  hold_until timestamptz not null,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz
);
create index if not exists cm_orders_tier_state on cm_orders (tier, is_test, state);
create index if not exists cm_orders_pi on cm_orders (stripe_payment_intent);

create table if not exists cm_events (
  event_id text primary key,                       -- Stripe event id, makes webhook handling idempotent
  type text not null,
  received_at timestamptz not null default now()
);

create table if not exists cm_interest (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  context text not null check (context in ('founding','contribute','events','general')),
  topics text[] not null default '{}',
  language text not null default 'en',
  contact_permission boolean not null check (contact_permission),
  newsletter boolean not null default false,
  idea text,
  notice_version text not null,
  created_at timestamptz not null default now(),
  unique (email, context)
);

create table if not exists cm_outbox (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references cm_orders(id),
  kind text not null check (kind in ('welcome','refund_notice')),
  status text not null default 'pending' check (status in ('pending','sent','failed','skipped')),
  created_at timestamptz not null default now(),
  unique (order_id, kind)                          -- deduplicates member emails
);

alter table cm_tiers enable row level security;
alter table cm_orders enable row level security;
alter table cm_events enable row level security;
alter table cm_interest enable row level security;
alter table cm_outbox enable row level security;
revoke all on cm_tiers, cm_orders, cm_events, cm_interest, cm_outbox from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then revoke all on cm_tiers, cm_orders, cm_events, cm_interest, cm_outbox from anon; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then revoke all on cm_tiers, cm_orders, cm_events, cm_interest, cm_outbox from authenticated; end if;
end $$;

-- Reserve one place. Serialised per tier and test flag, so the last slot can only be taken once.
-- Counts paid orders plus unexpired reservations. Returns the ref, or null when the tier is full.
create or replace function cm_reserve(p_tier text, p_test boolean, p_ref text, p_hold_minutes int)
returns text language plpgsql security definer set search_path = public as $$
declare t cm_tiers; used int;
begin
  select * into t from cm_tiers where tier = p_tier;
  if not found then return null; end if;
  perform pg_advisory_xact_lock(hashtext('cm:' || p_tier || ':' || p_test::text));
  select count(*) into used from cm_orders
    where tier = p_tier and is_test = p_test and (state = 'paid' or (state = 'reserved' and hold_until > now()));
  if used >= t.cap then return null; end if;
  insert into cm_orders (ref, tier, is_test, amount_cents, hold_until)
    values (p_ref, p_tier, p_test, t.price_cents, now() + make_interval(mins => p_hold_minutes));
  return p_ref;
end $$;

create or replace function cm_set_session(p_ref text, p_session text)
returns boolean language sql security definer set search_path = public as $$
  with u as (update cm_orders set stripe_session_id = p_session where ref = p_ref and state = 'reserved' returning 1) select exists (select 1 from u);
$$;

-- Confirm a payment from a verified webhook. Idempotent. Validates amount, currency and session.
-- Returns: paid | duplicate | unknown | quarantined | needs_refund
create or replace function cm_fulfil(p_session text, p_ref text, p_amount int, p_currency text, p_pi text, p_email text)
returns text language plpgsql security definer set search_path = public as $$
declare o cm_orders; t cm_tiers; used int;
begin
  select * into o from cm_orders where ref = p_ref for update;
  if not found then return 'unknown'; end if;
  if o.state in ('paid','refunded') then return 'duplicate'; end if;
  if o.stripe_session_id is distinct from p_session or o.amount_cents <> p_amount or lower(o.currency) <> lower(p_currency) then
    update cm_orders set state = 'quarantined', stripe_payment_intent = p_pi where id = o.id;
    return 'quarantined';
  end if;
  select * into t from cm_tiers where tier = o.tier;
  perform pg_advisory_xact_lock(hashtext('cm:' || o.tier || ':' || o.is_test::text));
  -- A late payment after the hold expired may only take a place if one is still free.
  select count(*) into used from cm_orders
    where tier = o.tier and is_test = o.is_test and id <> o.id and (state = 'paid' or (state = 'reserved' and hold_until > now()));
  if o.state <> 'reserved' or o.hold_until <= now() then
    if used >= t.cap then
      update cm_orders set state = 'needs_refund', stripe_payment_intent = p_pi, email = p_email where id = o.id;
      return 'needs_refund';
    end if;
  end if;
  update cm_orders set state = 'paid', paid_at = now(), stripe_payment_intent = p_pi, email = p_email where id = o.id;
  insert into cm_outbox (order_id, kind) values (o.id, 'welcome') on conflict do nothing;
  return 'paid';
end $$;

create or replace function cm_release(p_session text, p_state text)
returns boolean language sql security definer set search_path = public as $$
  with u as (update cm_orders set state = case when p_state = 'cancelled' then 'cancelled' else 'expired' end
             where stripe_session_id = p_session and state = 'reserved' returning 1) select exists (select 1 from u);
$$;

create or replace function cm_refund(p_pi text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update cm_orders set state = 'refunded', refunded_at = now() where stripe_payment_intent = p_pi and state in ('paid','needs_refund');
  get diagnostics n = row_count;
  if n > 0 then insert into cm_outbox (order_id, kind) select id, 'refund_notice' from cm_orders where stripe_payment_intent = p_pi on conflict do nothing; end if;
  return n > 0;
end $$;

create or replace function cm_record_event(p_id text, p_type text)
returns boolean language sql security definer set search_path = public as $$
  with i as (insert into cm_events (event_id, type) values (p_id, p_type) on conflict do nothing returning 1) select exists (select 1 from i);
$$;

-- Public aggregate: only counts and totals, excluding reservations, refunds and the other data set (test or live).
create or replace function cm_counters(p_test boolean)
returns json language sql security definer set search_path = public as $$
  select json_build_object(
    'tiers', (select coalesce(json_agg(json_build_object('slug', t.tier, 'cap', t.cap, 'priceCents', t.price_cents,
        'confirmed', (select count(*) from cm_orders o where o.tier = t.tier and o.is_test = p_test and o.state = 'paid'),
        'held', (select count(*) from cm_orders o where o.tier = t.tier and o.is_test = p_test and o.state = 'reserved' and o.hold_until > now())) order by t.price_cents), '[]'::json) from cm_tiers t),
    'netPaidCents', (select coalesce(sum(amount_cents), 0) from cm_orders where is_test = p_test and state = 'paid'),
    'asOf', now());
$$;

create or replace function cm_order_state(p_ref text)
returns text language sql security definer set search_path = public as $$
  select case state when 'paid' then 'confirmed' when 'reserved' then 'pending' else 'other' end from cm_orders where ref = p_ref;
$$;

create or replace function cm_add_interest(p_email text, p_context text, p_topics text[], p_language text, p_newsletter boolean, p_idea text, p_notice text)
returns boolean language sql security definer set search_path = public as $$
  with i as (insert into cm_interest (email, context, topics, language, contact_permission, newsletter, idea, notice_version)
    values (lower(p_email), p_context, p_topics, p_language, true, p_newsletter, p_idea, p_notice)
    on conflict (email, context) do update set topics = excluded.topics, language = excluded.language, newsletter = excluded.newsletter, idea = coalesce(excluded.idea, cm_interest.idea)
    returning 1) select exists (select 1 from i);
$$;

revoke all on function cm_reserve(text,boolean,text,int), cm_set_session(text,text), cm_fulfil(text,text,int,text,text,text),
  cm_release(text,text), cm_refund(text), cm_record_event(text,text), cm_counters(boolean), cm_order_state(text),
  cm_add_interest(text,text,text[],text,boolean,text,text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function cm_reserve(text,boolean,text,int), cm_set_session(text,text), cm_fulfil(text,text,int,text,text,text),
      cm_release(text,text), cm_refund(text), cm_record_event(text,text), cm_counters(boolean), cm_order_state(text),
      cm_add_interest(text,text,text[],text,boolean,text,text) to service_role;
  end if;
end $$;

-- Release a reservation by reference when the Stripe session could not be created.
create or replace function cm_cancel_ref(p_ref text)
returns boolean language sql security definer set search_path = public as $$
  with u as (update cm_orders set state = 'cancelled' where ref = p_ref and state = 'reserved' returning 1) select exists (select 1 from u);
$$;
revoke all on function cm_cancel_ref(text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then grant execute on function cm_cancel_ref(text) to service_role; end if;
end $$;

create or replace function cm_forget_event(p_id text)
returns void language sql security definer set search_path = public as $$ delete from cm_events where event_id = p_id; $$;
revoke all on function cm_forget_event(text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then grant execute on function cm_forget_event(text) to service_role; end if;
end $$;
