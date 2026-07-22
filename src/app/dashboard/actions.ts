"use server";

import { createClient } from "@/lib/supabase/server";
import { sendWhatsApp } from "@/lib/whatsapp";
import { revalidatePath } from "next/cache";
import type { CustomerDetails } from "./types";

// ── Shared context ────────────────────────────────────────────

async function getContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Explicit email filter — works even if RLS my_business_id() hasn't resolved yet
  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, stamps_required, reward_description")
    .eq("owner_email", user.email!)
    .single();
  if (!business) throw new Error("Business not found");

  return { supabase, business };
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** created_at of the customer's most recent reward, or null. */
async function lastRewardAt(
  supabase: Supabase,
  customerId: string
): Promise<string | null> {
  const { data } = await supabase
    .from("rewards")
    .select("created_at")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.created_at ?? null;
}

async function activeStampCount(
  supabase: Supabase,
  customerId: string,
  businessId: string
): Promise<number> {
  const since = await lastRewardAt(supabase, customerId);

  let query = supabase
    .from("stamps")
    .select("id", { count: "exact", head: true })
    .eq("customer_id", customerId)
    .eq("business_id", businessId);

  if (since) query = query.gt("created_at", since);

  const { count } = await query;
  return count ?? 0;
}

/** Ids of the customer's newest active stamps (since last reward), newest first. */
async function activeStampIdsDesc(
  supabase: Supabase,
  customerId: string,
  businessId: string,
  limit: number
): Promise<string[]> {
  const since = await lastRewardAt(supabase, customerId);

  let query = supabase
    .from("stamps")
    .select("id")
    .eq("customer_id", customerId)
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (since) query = query.gt("created_at", since);

  const { data } = await query;
  return data?.map((s) => s.id) ?? [];
}

// ── Stamp actions ─────────────────────────────────────────────

export async function addStamp(
  customerId: string
): Promise<{ reward: boolean; whatsappSent: boolean; error?: string }> {
  const { supabase, business } = await getContext();

  // Fetch customer upfront — needed for WhatsApp params regardless of outcome
  const { data: customer } = await supabase
    .from("customers")
    .select("name, phone")
    .eq("id", customerId)
    .maybeSingle();

  const { error: stampError } = await supabase
    .from("stamps")
    .insert({ customer_id: customerId, business_id: business.id });

  if (stampError) {
    return { reward: false, whatsappSent: false, error: stampError.message };
  }

  const count = await activeStampCount(supabase, customerId, business.id);

  let rewardEarned = false;
  if (count >= business.stamps_required) {
    await supabase
      .from("rewards")
      .insert({ customer_id: customerId, business_id: business.id });
    rewardEarned = true;
  }

  // ── WhatsApp notification (never fails the action) ────────
  let whatsappSent = false;
  if (customer) {
    const remaining = Math.max(0, business.stamps_required - count);

    const { sent } = await sendWhatsApp(
      rewardEarned
        ? {
            phone: customer.phone,
            templateName: "reward_unlocked",
            parameters: [customer.name, business.name, business.reward_description],
          }
        : {
            phone: customer.phone,
            templateName: "stamp_added",
            parameters: [
              customer.name,
              String(count),
              String(business.stamps_required),
              String(remaining),
            ],
          }
    );
    whatsappSent = sent;
  }

  revalidatePath("/dashboard");
  return { reward: rewardEarned, whatsappSent };
}

export async function removeStamp(
  customerId: string
): Promise<{ error?: string }> {
  const { supabase, business } = await getContext();

  const [stampId] = await activeStampIdsDesc(
    supabase,
    customerId,
    business.id,
    1
  );
  if (!stampId) return {}; // already at 0 — nothing to remove

  const { error } = await supabase.from("stamps").delete().eq("id", stampId);
  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return {};
}

// ── Customer CRUD ─────────────────────────────────────────────

export async function createCustomer(
  name: string,
  phone: string
): Promise<{ id?: string; whatsappSent: boolean; error?: string }> {
  const { supabase, business } = await getContext();

  const { data, error } = await supabase
    .from("customers")
    .insert({
      name: name.trim(),
      phone: phone.trim(),
      business_id: business.id,
    })
    .select("id")
    .single();

  if (error) {
    const msg =
      error.code === "23505"
        ? "A customer with this phone number already exists."
        : error.message;
    return { whatsappSent: false, error: msg };
  }

  // Card link for the customer — sent via WhatsApp once WATI is live
  console.log(`[card] New customer card URL: /card/${data.id}`);

  // ── WhatsApp welcome message (never fails the action) ─────
  const { sent: whatsappSent } = await sendWhatsApp({
    phone: phone.trim(),
    templateName: "welcome_card",
    parameters: [name.trim(), business.name],
  });

  revalidatePath("/dashboard");
  return { id: data.id, whatsappSent };
}

export async function updateCustomer(
  customerId: string,
  input: { name: string; phone: string; stampCount: number }
): Promise<{ error?: string }> {
  const { supabase, business } = await getContext();

  const { error: updateError } = await supabase
    .from("customers")
    .update({ name: input.name.trim(), phone: input.phone.trim() })
    .eq("id", customerId);

  if (updateError) {
    return {
      error:
        updateError.code === "23505"
          ? "Another customer already uses this phone number."
          : updateError.message,
    };
  }

  // ── Manual stamp override: insert or delete the difference ─
  const target = Math.max(
    0,
    Math.min(Math.floor(input.stampCount), business.stamps_required)
  );
  const current = await activeStampCount(supabase, customerId, business.id);

  if (target > current) {
    const rows = Array.from({ length: target - current }, () => ({
      customer_id: customerId,
      business_id: business.id,
    }));
    const { error } = await supabase.from("stamps").insert(rows);
    if (error) return { error: error.message };
  } else if (target < current) {
    const ids = await activeStampIdsDesc(
      supabase,
      customerId,
      business.id,
      current - target
    );
    if (ids.length > 0) {
      const { error } = await supabase.from("stamps").delete().in("id", ids);
      if (error) return { error: error.message };
    }
  }

  revalidatePath("/dashboard");
  return {};
}

export async function deleteCustomers(
  customerIds: string[]
): Promise<{ error?: string }> {
  if (customerIds.length === 0) return {};
  const { supabase } = await getContext();

  // Stamps and rewards are removed by ON DELETE CASCADE
  const { error } = await supabase
    .from("customers")
    .delete()
    .in("id", customerIds);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return {};
}

export async function deleteCustomer(
  customerId: string
): Promise<{ error?: string }> {
  return deleteCustomers([customerId]);
}

// ── Customer details (side panel) ─────────────────────────────

export async function getCustomerDetails(
  customerId: string
): Promise<CustomerDetails | { error: string }> {
  const { supabase, business } = await getContext();

  const [stampsRes, rewardsRes] = await Promise.all([
    supabase
      .from("stamps")
      .select("id, created_at")
      .eq("customer_id", customerId)
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("rewards")
      .select("id, created_at, claimed_at")
      .eq("customer_id", customerId)
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),
  ]);

  if (stampsRes.error) return { error: stampsRes.error.message };
  if (rewardsRes.error) return { error: rewardsRes.error.message };

  const stamps = stampsRes.data ?? [];
  return {
    stamps,
    rewards: rewardsRes.data ?? [],
    totalVisits: stamps.length,
  };
}
