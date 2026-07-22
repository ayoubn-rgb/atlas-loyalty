-- ============================================================
-- Atlas Loyalty — Fix: allow the owner to delete their business
-- Run this in the Supabase SQL Editor on the EXISTING database.
--
-- Required by the "Delete account" button on /settings.
-- schema.sql defined no DELETE policy on businesses, so the
-- delete would silently remove 0 rows.
-- ============================================================

drop policy if exists "businesses: owner delete" on public.businesses;

create policy "businesses: owner delete"
  on public.businesses for delete
  using (owner_email = auth.jwt() ->> 'email');
