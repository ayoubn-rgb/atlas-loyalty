"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

function fail(message: string): never {
  redirect(`/signup?error=${encodeURIComponent(message)}`);
}

const NETWORK_ERROR_MSG =
  "Could not reach the authentication server. Please check your connection and try again.";

// supabase-js returns network failures as AuthRetryableFetchError
// ("fetch failed") instead of throwing — detect and rephrase them.
function isNetworkError(error: { name?: string; message: string; status?: number }) {
  return (
    error.name === "AuthRetryableFetchError" ||
    error.status === 0 ||
    /fetch failed|failed to fetch|network/i.test(error.message)
  );
}

export async function signupAction(formData: FormData) {
  const supabase = await createClient();

  const email = (formData.get("email") as string).trim();
  const password = formData.get("password") as string;
  const businessName = (formData.get("businessName") as string).trim();

  if (!email || !password || !businessName) {
    fail("Please fill in all fields.");
  }

  let user = null;
  let session = null;
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) fail(isNetworkError(error) ? NETWORK_ERROR_MSG : error.message);
    user = data.user;
    session = data.session;
  } catch (err) {
    // redirect() throws — let it through
    if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) throw err;
    fail(NETWORK_ERROR_MSG);
  }

  if (!user) fail("Could not create account. Please try again.");

  // No session means email confirmation is required — the businesses
  // insert below needs an authenticated session to pass RLS.
  if (!session) {
    fail(
      "Account created — please confirm your email, then sign in to finish setup."
    );
  }

  const { error: insertError } = await supabase.from("businesses").insert({
    name: businessName,
    owner_email: email,
  });

  if (insertError) {
    fail(
      insertError.code === "23505"
        ? "A business is already registered with this email. Try signing in instead."
        : `Account created, but setting up your business failed: ${insertError.message}`
    );
  }

  redirect("/dashboard");
}
