"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function getContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Non autorisé");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name")
    .eq("owner_email", user.email!)
    .single();
  if (!business) throw new Error("Commerce introuvable");

  return { supabase, user, business };
}

// ── 1. Business profile ───────────────────────────────────────

export async function updateBusinessProfile(
  formData: FormData
): Promise<{ error?: string }> {
  const { supabase, business } = await getContext();

  const name = ((formData.get("name") as string) ?? "").trim();
  if (!name) return { error: "Le nom du commerce est requis." };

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
  if (!rewardDescription) return { error: "La description de la récompense est requise." };

  const stampsRaw = Number(formData.get("stamps_required"));
  if (!Number.isInteger(stampsRaw) || stampsRaw < 3 || stampsRaw > 30) {
    return { error: "Le nombre de tampons requis doit être entre 3 et 30." };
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
    return { error: "Le mot de passe doit contenir au moins 8 caractères." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Les mots de passe ne correspondent pas." };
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
    return { error: "Le nom saisi ne correspond pas au nom de votre commerce." };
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
        "Aucune suppression effectuée — la politique DELETE sur businesses est manquante. Exécutez supabase/fix_delete_policy.sql dans l'éditeur SQL Supabase.",
    };
  }

  // Note: removing the Supabase Auth user itself requires the service
  // role key (admin API) — the login remains but owns no data.
  await supabase.auth.signOut();
  redirect("/");
}
