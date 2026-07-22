"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  const supabase = await createClient();

  let errorCode: string | null = null;
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    });
    if (error) {
      // supabase-js returns network failures as AuthRetryableFetchError
      // ("fetch failed") instead of throwing — distinguish them from
      // genuinely wrong credentials.
      const isNetwork =
        error.name === "AuthRetryableFetchError" ||
        error.status === 0 ||
        /fetch failed|failed to fetch|network/i.test(error.message);
      errorCode = isNetwork ? "network" : "invalid_credentials";
    }
  } catch {
    errorCode = "network";
  }

  if (errorCode) {
    redirect(`/login?error=${errorCode}`);
  }

  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
