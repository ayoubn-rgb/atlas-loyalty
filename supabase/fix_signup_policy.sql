-- ============================================================
-- Atlas Loyalty — Fix: allow signup to create the business row
-- Run this in the Supabase SQL Editor on the EXISTING database.
--
-- schema.sql had no INSERT policy on businesses, so the row
-- insert right after auth.signUp() was blocked by RLS.
-- ============================================================

drop policy if exists "businesses: owner insert" on public.businesses;

create policy "businesses: owner insert"
  on public.businesses for insert
  with check (owner_email = auth.jwt() ->> 'email');
