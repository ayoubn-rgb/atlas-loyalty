import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";
import { getT } from "@/lib/i18n-server";

export const metadata = {
  title: "Atlas Loyalty — Cartes de fidélité digitales pour votre commerce",
  description:
    "Remplacez vos cartes de tampons papier. Ajoutez vos clients par téléphone, tamponnez leur carte depuis votre tableau de bord, et envoyez des mises à jour automatiques par WhatsApp.",
};

// ── Design tokens ────────────────────────────────────────────
// bg #0A0A0A · surface #161616 · border #2A2520
// gold #C9A96E · text #F0EAE0 · muted #8A8070

function StarIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function WhatsAppIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      <div className="w-8 h-8 rounded-lg bg-[#C9A96E] flex items-center justify-center shadow-[0_0_20px_rgba(201,169,110,0.25)]">
        <StarIcon className="w-4.5 h-4.5 text-[#0A0A0A]" />
      </div>
      <span className="font-bold tracking-tight text-[#F0EAE0] group-hover:text-[#C9A96E] transition-colors">
        Atlas Loyalty
      </span>
    </Link>
  );
}

export default async function LandingPage() {
  const { t } = await getT();

  const steps = [
    { step: "01", title: t("step1Title"), description: t("step1Desc") },
    { step: "02", title: t("step2Title"), description: t("step2Desc") },
    { step: "03", title: t("step3Title"), description: t("step3Desc") },
  ];

  const features = [
    { title: t("feat1Title"), desc: t("feat1Desc") },
    { title: t("feat2Title"), desc: t("feat2Desc") },
    { title: t("feat3Title"), desc: t("feat3Desc") },
    { title: t("feat4Title"), desc: t("feat4Desc") },
    { title: t("feat5Title"), desc: t("feat5Desc") },
    { title: t("feat6Title"), desc: t("feat6Desc") },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F0EAE0] flex flex-col font-[family-name:var(--font-geist-sans)] antialiased">
      <nav className="sticky top-0 z-20 bg-[#0A0A0A]/85 backdrop-blur-md border-b border-[#2A2520]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="hidden sm:flex items-center gap-8 text-sm text-[#8A8070]">
            <a href="#features" className="hover:text-[#F0EAE0] transition-colors">
              {t("navFeatures")}
            </a>
            <a href="#pricing" className="hover:text-[#F0EAE0] transition-colors">
              {t("navPricing")}
            </a>
            <Link href="/login" className="hover:text-[#F0EAE0] transition-colors">
              {t("signIn")}
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <Link
              href="/signup"
              className="rounded-lg bg-[#C9A96E] px-4 py-2 text-sm font-semibold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors"
            >
              {t("startFreeTrial")}
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-24 pb-28 px-6">
          <div className="absolute inset-0 -z-10 pointer-events-none">
            <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,169,110,0.12),transparent_65%)]" />
          </div>

          <div className="max-w-3xl mx-auto text-center space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2A2520] bg-[#161616] px-4 py-1.5 text-xs font-medium text-[#C9A96E]">
              <WhatsAppIcon className="w-3.5 h-3.5" />
              {t("heroBadge")}
            </span>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
              {t("heroTitleLine1")}
              <br />
              <span className="text-[#C9A96E]">{t("heroTitleLine2")}</span>
            </h1>

            <p className="text-lg text-[#8A8070] max-w-xl mx-auto leading-relaxed">
              {t("heroSubtitle")}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link
                href="/signup"
                className="rounded-xl bg-[#C9A96E] px-7 py-3.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors shadow-[0_0_30px_rgba(201,169,110,0.3)]"
              >
                {t("heroCtaTrial")}
              </Link>
              <a
                href="#how-it-works"
                className="rounded-xl border border-[#2A2520] px-7 py-3.5 text-sm font-semibold text-[#F0EAE0] hover:border-[#C9A96E]/50 hover:bg-[#161616] transition-colors"
              >
                {t("heroCtaHow")}
              </a>
            </div>

            <p className="text-xs text-[#8A8070] tracking-wide">
              {t("heroTagline")}
            </p>
          </div>

          {/* Hero card mockup */}
          <div className="mt-20 max-w-sm mx-auto">
            <div className="rounded-2xl bg-[#161616] border border-[#2A2520] p-6 space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(201,169,110,0.08)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#C9A96E]/15 border border-[#C9A96E]/30 flex items-center justify-center">
                    <StarIcon className="w-4 h-4 text-[#C9A96E]" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[#F0EAE0]">Café Argana</p>
                    <p className="text-[10px] uppercase tracking-widest text-[#8A8070]">
                      {t("mockupLoyaltyCard")}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#C9A96E]/30 bg-[#C9A96E]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#C9A96E]">
                  {t("mockupActive")}
                </span>
              </div>

              <div>
                <p className="text-xs text-[#8A8070] mb-1">{t("mockupCardHolder")}</p>
                <p className="font-medium text-[#F0EAE0]">Fatima Zahra</p>
              </div>

              <div className="flex gap-2 flex-wrap">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                      i < 7
                        ? "bg-[#C9A96E] border-[#C9A96E] shadow-[0_0_12px_rgba(201,169,110,0.35)]"
                        : "bg-transparent border-[#2A2520]"
                    }`}
                  >
                    {i < 7 && <StarIcon className="w-3.5 h-3.5 text-[#0A0A0A]" />}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[#8A8070] tabular-nums">
                  7 / 10 {t("mockupStampsLabel")}
                </span>
                <span className="text-xs text-[#C9A96E] font-medium">
                  {t("mockupGoal")}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-24 px-6 border-t border-[#2A2520]">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight">
                {t("howTitle1")} <span className="text-[#C9A96E]">{t("howTitle2")}</span>
              </h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-10">
              {steps.map(({ step, title, description }, i) => (
                <div key={step} className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#161616] border border-[#2A2520] text-[#C9A96E] flex items-center justify-center">
                      {i === 0 && (
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                        </svg>
                      )}
                      {i === 1 && (
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                        </svg>
                      )}
                      {i === 2 && <WhatsAppIcon className="w-6 h-6" />}
                    </div>
                    <span className="text-xs font-bold tracking-[0.25em] text-[#8A8070]">
                      {t("step")} {step}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg text-[#F0EAE0]">{title}</h3>
                  <p className="text-sm text-[#8A8070] leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24 px-6 border-t border-[#2A2520]">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-center text-3xl font-bold tracking-tight mb-14">
              {t("featuresTitle1")}{" "}
              <span className="text-[#C9A96E]">{t("featuresTitle2")}</span>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map(({ title, desc }) => (
                <div
                  key={title}
                  className="rounded-2xl bg-[#161616] border border-[#2A2520] p-6 space-y-3 hover:border-[#C9A96E]/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#C9A96E]/10 border border-[#C9A96E]/25 text-[#C9A96E] flex items-center justify-center">
                    <StarIcon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-[#F0EAE0]">{title}</h3>
                  <p className="text-sm text-[#8A8070] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-24 px-6 border-t border-[#2A2520]">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-bold tracking-tight">
                {t("pricingTitle1")}{" "}
                <span className="text-[#C9A96E]">{t("pricingTitle2")}</span>
              </h2>
            </div>

            <div className="max-w-sm mx-auto rounded-2xl bg-[#161616] border border-[#C9A96E]/40 overflow-hidden shadow-[0_0_60px_rgba(201,169,110,0.1)]">
              <div className="px-8 pt-8 pb-6 text-center border-b border-[#2A2520]">
                <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#C9A96E]">
                  {t("pricingPlan")}
                </p>
                <p className="mt-4 text-5xl font-extrabold text-[#F0EAE0]">
                  499 <span className="text-2xl font-bold text-[#C9A96E]">MAD</span>
                </p>
                <p className="mt-2 text-sm text-[#8A8070]">{t("pricingFee")}</p>
              </div>

              <ul className="px-8 py-6 space-y-3.5">
                {[t("pricingF1"), t("pricingF2"), t("pricingF3"), t("pricingF4"), t("pricingF5")].map((feat) => (
                  <li key={feat} className="flex items-center gap-3 text-sm text-[#F0EAE0]">
                    <svg className="w-4 h-4 shrink-0 text-[#C9A96E]" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    {feat}
                  </li>
                ))}
              </ul>

              <div className="px-8 pb-8">
                <Link
                  href="/signup"
                  className="block w-full text-center rounded-xl bg-[#C9A96E] py-3.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors"
                >
                  {t("pricingCta")}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonial */}
        <section className="py-24 px-6 border-t border-[#2A2520]">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <div className="flex justify-center gap-1 text-[#C9A96E]">
              {Array.from({ length: 5 }).map((_, i) => (
                <StarIcon key={i} className="w-4 h-4" />
              ))}
            </div>
            <blockquote className="text-xl sm:text-2xl font-medium leading-relaxed text-[#F0EAE0]">
              {t("testimonialQuote")}
            </blockquote>
            <div>
              <p className="font-semibold text-[#C9A96E]">Youssef B.</p>
              <p className="text-sm text-[#8A8070]">{t("testimonialRole")}</p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-20 px-6 border-t border-[#2A2520] relative overflow-hidden">
          <div className="absolute inset-0 -z-10 pointer-events-none">
            <div className="absolute bottom-[-250px] left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,169,110,0.1),transparent_65%)]" />
          </div>
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">{t("ctaTitle")}</h2>
            <p className="text-[#8A8070]">{t("ctaSubtitle")}</p>
            <Link
              href="/signup"
              className="inline-block rounded-xl bg-[#C9A96E] px-8 py-3.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors shadow-[0_0_30px_rgba(201,169,110,0.3)]"
            >
              {t("heroCtaTrial")}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#2A2520] px-6 py-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-md bg-[#C9A96E] flex items-center justify-center">
              <StarIcon className="w-3.5 h-3.5 text-[#0A0A0A]" />
            </div>
            <span className="font-semibold text-[#F0EAE0]">Atlas Loyalty</span>
            <span className="text-[#8A8070]">{t("footerTagline")}</span>
          </div>
          <div className="flex items-center gap-6 text-[#8A8070]">
            <Link href="/signup" className="hover:text-[#F0EAE0] transition-colors">
              {t("signUp")}
            </Link>
            <Link href="/login" className="hover:text-[#F0EAE0] transition-colors">
              {t("signIn")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
