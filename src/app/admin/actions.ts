"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/adminAuth";

export async function setBusinessDisabled(
  businessId: string,
  disabled: boolean
) {
  if (!(await isAdmin())) redirect("/admin/login");

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("businesses")
    .update({ disabled })
    .eq("id", businessId);

  if (error) {
    // Most likely cause: admin_disabled_column.sql not run yet
    redirect(`/admin?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin");
}
