import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";
import SettingsForm from "./SettingsForm";
import LanguageToggle from "@/components/LanguageToggle";
import { getT } from "@/lib/i18n-server";
import type { Business } from "@/app/dashboard/types";

export const metadata = { title: "Paramètres — Atlas Loyalty" };

function StarIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

export default async function SettingsPage() {
  const supabase = await createClient();
  const { t } = await getT();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_email", user.email!)
    .single<Business>();

  if (!business) redirect("/dashboard");

  // First customer id (if any) — used for the live card image preview
  const { data: firstCustomer } = await supabase
    .from("customers")
    .select("id")
    .eq("business_id", business.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return (
    <div
      data-dark
      className="min-h-screen bg-[#0A0A0A] text-[#F0EAE0] font-[family-name:var(--font-geist-sans)] antialiased"
    >
      {/* Nav — same structure as the dashboard header */}
      <nav className="bg-[#0A0A0A]/85 backdrop-blur-md border-b border-[#2A2520] sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#C9A96E] flex items-center justify-center shrink-0">
              <StarIcon className="w-4 h-4 text-[#0A0A0A]" />
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Link
                href="/dashboard"
                className="font-semibold text-[#F0EAE0] hover:text-[#C9A96E] transition-colors"
              >
                {business.name}
              </Link>
              <span className="text-[#2A2520]">/</span>
              <span className="text-[#8A8070]">{t("settings")}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <LanguageToggle />
            <Link
              href="/dashboard"
              className="text-xs text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
            >
              ← {t("backToDashboard")}
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="text-xs text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
              >
                {t("signOut")}
              </button>
            </form>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-[#F0EAE0]">
            {t("settingsPageTitle")}
          </h1>
          <p className="mt-1 text-sm text-[#8A8070]">{t("settingsIntro")}</p>
        </div>

        <SettingsForm
          business={business}
          email={user.email!}
          previewCustomerId={firstCustomer?.id ?? null}
        />
      </main>
    </div>
  );
}
