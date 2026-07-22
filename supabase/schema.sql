-- ============================================================
-- Atlas Loyalty — Full Database Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- ── 1. TABLES ──────────────────────────────────────────────

create table if not exists public.businesses (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  owner_email      text not null unique,
  logo_url         text,
  reward_description text not null default 'Free reward!',
  stamps_required  int not null default 10,
  created_at       timestamptz not null default now()
);

create table if not exists public.customers (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name        text not null,
  phone       text not null,
  created_at  timestamptz not null default now(),
  unique(business_id, phone)
);

create table if not exists public.stamps (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create table if not exists public.rewards (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  claimed_at  timestamptz,
  created_at  timestamptz not null default now()
);

-- ── 2. ROW LEVEL SECURITY ──────────────────────────────────

alter table public.businesses enable row level security;
alter table public.customers  enable row level security;
alter table public.stamps     enable row level security;
alter table public.rewards    enable row level security;

-- Helper: resolve the authenticated user's business_id.
-- Stored as a stable function so all policies share one definition.
create or replace function public.my_business_id()
returns uuid
language sql stable security definer
as $$
  select id from public.businesses
  where owner_email = auth.jwt() ->> 'email'
  limit 1;
$$;

-- businesses: each owner sees only their own row
create policy "businesses: owner select"
  on public.businesses for select
  using (owner_email = auth.jwt() ->> 'email');

create policy "businesses: owner update"
  on public.businesses for update
  using (owner_email = auth.jwt() ->> 'email');

-- Needed by signup: the freshly authenticated user inserts their own row
create policy "businesses: owner insert"
  on public.businesses for insert
  with check (owner_email = auth.jwt() ->> 'email');

-- Needed by /settings "Delete account": owner removes their business
create policy "businesses: owner delete"
  on public.businesses for delete
  using (owner_email = auth.jwt() ->> 'email');

-- customers: scoped to the authenticated business
create policy "customers: owner select"
  on public.customers for select
  using (business_id = public.my_business_id());

create policy "customers: owner insert"
  on public.customers for insert
  with check (business_id = public.my_business_id());

create policy "customers: owner update"
  on public.customers for update
  using (business_id = public.my_business_id());

create policy "customers: owner delete"
  on public.customers for delete
  using (business_id = public.my_business_id());

-- stamps: scoped to the authenticated business
create policy "stamps: owner select"
  on public.stamps for select
  using (business_id = public.my_business_id());

create policy "stamps: owner insert"
  on public.stamps for insert
  with check (business_id = public.my_business_id());

create policy "stamps: owner delete"
  on public.stamps for delete
  using (business_id = public.my_business_id());

-- rewards: scoped to the authenticated business
create policy "rewards: owner select"
  on public.rewards for select
  using (business_id = public.my_business_id());

create policy "rewards: owner insert"
  on public.rewards for insert
  with check (business_id = public.my_business_id());

create policy "rewards: owner update"
  on public.rewards for update
  using (business_id = public.my_business_id());

-- ── 3. USEFUL VIEWS ────────────────────────────────────────

-- Current stamp count per customer (stamps since last reward)
create or replace view public.customer_stamp_counts as
select
  c.id          as customer_id,
  c.business_id,
  c.name,
  c.phone,
  count(s.id)   as stamp_count
from public.customers c
left join public.stamps s
  on s.customer_id = c.id
  and s.created_at > coalesce(
    (select max(r.created_at) from public.rewards r
     where r.customer_id = c.id and r.claimed_at is not null),
    '1970-01-01'
  )
group by c.id, c.business_id, c.name, c.phone;

-- ── 4. SEED: register business row on first login ──────────
-- After a user signs up via Supabase Auth, call this function
-- from the app (or a Supabase trigger) to create their business row.
-- The app handles this in /api/auth/callback — see Next.js code.
