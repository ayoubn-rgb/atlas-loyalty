-- ============================================================
-- Atlas Loyalty — Admin: business disabled flag
-- Run this in the Supabase SQL Editor on the EXISTING database.
--
-- Used by the /admin panel's Deactivate button.
-- ============================================================

alter table public.businesses
  add column if not exists disabled boolean not null default false;
