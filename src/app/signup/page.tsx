import Link from "next/link";
import { signupAction } from "./actions";
import LanguageToggle from "@/components/LanguageToggle";
import { getT } from "@/lib/i18n-server";

export const metadata = { title: "Créer un compte — Atlas Loyalty" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const errorMessage = params.error ? decodeURIComponent(params.error) : null;
  const { t } = await getT();

  return (
    <main
      data-dark
      className="min-h-screen flex items-center justify-center bg-[#0A0A0A] text-[#F0EAE0] px-4 py-12 font-[family-name:var(--font-geist-sans)] antialiased relative overflow-hidden"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,169,110,0.1),transparent_65%)]" />
      </div>

      <div className="absolute top-4 right-4 z-10">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md space-y-6 relative">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#C9A96E] flex items-center justify-center shadow-[0_0_20px_rgba(201,169,110,0.25)]">
              <svg
                className="w-4.5 h-4.5 text-[#0A0A0A]"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-[#F0EAE0] group-hover:text-[#C9A96E] transition-colors">
              Atlas Loyalty
            </span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-[#F0EAE0]">{t("signupTitle")}</h1>
          <p className="mt-1 text-sm text-[#8A8070]">{t("signupSubtitle")}</p>
        </div>

        <div className="bg-[#161616] rounded-2xl border border-[#2A2520] p-8">
          {errorMessage && (
            <div className="mb-5 rounded-xl bg-red-950/40 border border-red-900/60 px-4 py-3 text-sm text-red-400">
              {errorMessage}
            </div>
          )}

          <form action={signupAction} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#F0EAE0] mb-1.5">
                {t("businessNameLabel")}
              </label>
              <input
                name="businessName"
                type="text"
                required
                autoFocus
                autoComplete="off"
                placeholder={t("businessNamePlaceholder")}
                className="w-full rounded-xl bg-[#1E1E1E] border border-[#2A2520] px-3 py-2.5 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent transition-shadow"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#F0EAE0] mb-1.5">
                {t("emailLabel")}
              </label>
              <input
                name="email"
                type="email"
                required
                autoComplete="off"
                placeholder={t("emailPlaceholder")}
                className="w-full rounded-xl bg-[#1E1E1E] border border-[#2A2520] px-3 py-2.5 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent transition-shadow"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#F0EAE0] mb-1.5">
                {t("passwordLabel")}
              </label>
              <input
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="off"
                placeholder={t("signupPasswordPlaceholder")}
                className="w-full rounded-xl bg-[#1E1E1E] border border-[#2A2520] px-3 py-2.5 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent transition-shadow"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#C9A96E] py-2.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors mt-2 shadow-[0_0_30px_rgba(201,169,110,0.2)]"
            >
              {t("signupSubmit")}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#8A8070]">
          {t("signupBottomPrompt")}{" "}
          <Link
            href="/login"
            className="font-semibold text-[#C9A96E] hover:text-[#d8bc85] transition-colors"
          >
            {t("signupBottomLink")}
          </Link>
        </p>
      </div>
    </main>
  );
}
