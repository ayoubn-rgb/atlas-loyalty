"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function getContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name")
    .eq("owner_email", user.email!)
    .single();
  if (!business) throw new Error("Business not found");

  return { supabase, user, business };
}

// ── 1. Business profile ───────────────────────────────────────

export async function updateBusinessProfile(
  formData: FormData
): Promise<{ error?: string }> {
  const { supabase, business } = await getContext();

  const name = ((formData.get("name") as string) ?? "").trim();
  if (!name) return { error: "Business name is required." };

  const logoUrl = ((formData.get("logo_url") as string) ?? "").trim() || null;

  const { error } = await supabase
    .from("businesses")
    .update({ name, logo_url: logoUrl })
    .eq("id", business.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/settings");
  return {};
}

// ── 2. Loyalty card settings ──────────────────────────────────

export async function updateCardSettings(
  formData: FormData
): Promise<{ error?: string }> {
  const { supabase, business } = await getContext();

  const rewardDescription = (
    (formData.get("reward_description") as string) ?? ""
  ).trim();
  if (!rewardDescription) return { error: "Reward description is required." };

  const stampsRaw = Number(formData.get("stamps_required"));
  if (!Number.isInteger(stampsRaw) || stampsRaw < 3 || stampsRaw > 30) {
    return { error: "Stamps required must be between 3 and 30." };
  }

  const { error } = await supabase
    .from("businesses")
    .update({
      reward_description: rewardDescription,
      stamps_required: stampsRaw,
    })
    .eq("id", business.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/settings");
  return {};
}

// ── 3. Account ────────────────────────────────────────────────

export async function changePassword(
  formData: FormData
): Promise<{ error?: string }> {
  const { supabase } = await getContext();

  const newPassword = (formData.get("newPassword") as string) ?? "";
  const confirmPassword = (formData.get("confirmPassword") as string) ?? "";

  if (newPassword.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: error.message };

  return {};
}

// ── 4. Danger zone ────────────────────────────────────────────

export async function deleteAccount(
  formData: FormData
): Promise<{ error?: string }> {
  const { supabase, business } = await getContext();

  const confirmName = ((formData.get("confirmName") as string) ?? "").trim();
  if (confirmName !== business.name) {
    return { error: "The name you typed does not match your business name." };
  }

  // Deletes the business row; customers, stamps and rewards follow
  // via ON DELETE CASCADE. Requires the businesses DELETE RLS policy
  // (supabase/fix_delete_policy.sql).
  const { data: deleted, error } = await supabase
    .from("businesses")
    .delete()
    .eq("id", business.id)
    .select("id");

  if (error) return { error: error.message };
  if (!deleted || deleted.length === 0) {
    return {
      error:
        "Nothing was deleted — the businesses DELETE policy is missing. Run supabase/fix_delete_policy.sql in the Supabase SQL Editor.",
    };
  }

  // Note: removing the Supabase Auth user itself requires the service
  // role key (admin API) — the login remains but owns no data.
  await supabase.auth.signOut();
  redirect("/");
}
