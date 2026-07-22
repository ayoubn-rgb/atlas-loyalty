-- ============================================================
-- Atlas Loyalty — Public card RPC
-- Matches the function already deployed in production:
--   get_public_card(customer_id uuid) → single json object
--
-- Powers the public /card/[customerId] page. RLS keeps all
-- tables owner-only, so anonymous visitors read card data
-- through this SECURITY DEFINER function instead. It exposes
-- only the fields needed to render one card, looked up by an
-- unguessable customer UUID. The customer's phone number is
-- deliberately NOT returned.
-- ============================================================

-- Clean up any older signature so no ambiguous overloads exist
drop function if exists public.get_public_card(p_customer_id uuid);
drop function if exists public.get_public_card(customer_id uuid);

create or replace function public.get_public_card(customer_id uuid)
returns json
language sql stable security definer
set search_path = public
as $$
  select json_build_object(
    'id', c.id,
    'name', c.name,
    'business_name', b.name,
    'business_logo', b.logo_url,
    'stamps_required', b.stamps_required,
    'reward_description', b.reward_description,
    -- Stamps since the customer's last reward (same rule as the dashboard)
    'stamp_count', (
      select count(*)
      from public.stamps s
      where s.customer_id = c.id
        and s.created_at > coalesce(
          (select max(r.created_at) from public.rewards r where r.customer_id = c.id),
          '1970-01-01'::timestamptz
        )
    ),
    'rewards_earned', (
      select count(*) from public.rewards r where r.customer_id = c.id
    )
  )
  from public.customers c
  join public.businesses b on b.id = c.business_id
  where c.id = customer_id;
$$;

revoke all on function public.get_public_card(uuid) from public;
grant execute on function public.get_public_card(uuid) to anon, authenticated;
