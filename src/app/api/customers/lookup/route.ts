import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get("phone")?.trim();

  if (!phone) return NextResponse.json(null);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json(null, { status: 401 });

  const { data: business } = await supabase
    .from("businesses")
    .select("id, stamps_required")
    .single();
  if (!business) return NextResponse.json(null, { status: 404 });

  const { data: customer } = await supabase
    .from("customers")
    .select("id, name, phone")
    .eq("phone", phone)
    .maybeSingle();

  if (!customer) return NextResponse.json(null);

  // Count stamps since last reward
  const { data: lastReward } = await supabase
    .from("rewards")
    .select("created_at")
    .eq("customer_id", customer.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let stampsQuery = supabase
    .from("stamps")
    .select("id", { count: "exact", head: true })
    .eq("customer_id", customer.id)
    .eq("business_id", business.id);

  if (lastReward?.created_at) {
    stampsQuery = stampsQuery.gt("created_at", lastReward.created_at);
  }

  const { count } = await stampsQuery;

  return NextResponse.json({
    ...customer,
    stampCount: count ?? 0,
    stampsRequired: business.stamps_required,
  });
}
