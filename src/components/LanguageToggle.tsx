"use client";

import { useLocale } from "@/lib/i18n";

type Props = {
  /** Optional visual variant. "dark" is for the dark app surfaces. */
  variant?: "dark" | "light";
};

/** Compact "FR | EN" pill that switches locales in place. */
export default function LanguageToggle({ variant = "dark" }: Props) {
  const { locale, setLocale } = useLocale();

  const isDark = variant === "dark";
  const activeCls = isDark
    ? "text-[#C9A96E] font-bold"
    : "text-indigo-600 font-bold";
  const inactiveCls = isDark
    ? "text-[#8A8070] hover:text-[#F0EAE0]"
    : "text-gray-400 hover:text-gray-700";
  const sepCls = isDark ? "text-[#2A2520]" : "text-gray-300";
  const wrapperCls = isDark
    ? "inline-flex items-center gap-1.5 rounded-full border border-[#2A2520] bg-[#161616] px-2.5 py-1 text-[11px] transition-colors"
    : "inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11px] transition-colors";

  return (
    <div
      className={wrapperCls}
      role="group"
      aria-label="Choix de la langue / Language selector"
    >
      <button
        type="button"
        onClick={() => setLocale("fr")}
        className={`transition-colors ${
          locale === "fr" ? activeCls : inactiveCls
        }`}
        aria-pressed={locale === "fr"}
      >
        FR
      </button>
      <span className={sepCls}>|</span>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`transition-colors ${
          locale === "en" ? activeCls : inactiveCls
        }`}
        aria-pressed={locale === "en"}
      >
        EN
      </button>
    </div>
  );
}
