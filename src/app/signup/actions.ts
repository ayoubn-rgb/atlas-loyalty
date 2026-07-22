"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

function fail(message: string): never {
  redirect(`/signup?error=${encodeURIComponent(message)}`);
}

const NETWORK_ERROR_MSG =
  "Impossible de joindre le serveur d'authentification. Vérifiez votre connexion et réessayez.";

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
    fail("Veuillez remplir tous les champs.");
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

  if (!user) fail("Impossible de créer le compte. Veuillez réessayer.");

  // No session means email confirmation is required — the businesses
  // insert below needs an authenticated session to pass RLS.
  if (!session) {
    fail(
      "Compte créé — veuillez confirmer votre email, puis vous connecter pour finaliser l'installation."
    );
  }

  const { error: insertError } = await supabase.from("businesses").insert({
    name: businessName,
    owner_email: email,
  });

  if (insertError) {
    fail(
      insertError.code === "23505"
        ? "Un commerce est déjà enregistré avec cet email. Essayez plutôt de vous connecter."
        : `Compte créé, mais l'installation de votre commerce a échoué : ${insertError.message}`
    );
  }

  redirect("/dashboard");
}
