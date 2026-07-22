"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  dict,
  type Locale,
  type TranslationKey,
} from "./i18n-dict";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TranslationKey) => string;
};

const LocaleContext = createContext<Ctx>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (key) => dict[DEFAULT_LOCALE][key],
});

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const router = useRouter();

  // On mount: honor localStorage if it disagrees with the SSR cookie
  // (e.g. cookie missing on first visit but user switched last session).
  // Deferred to a microtask so the setState fires outside the effect body.
  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? (window.localStorage.getItem("locale") as Locale | null)
        : null;
    if (stored !== "fr" && stored !== "en") return;
    if (stored === locale) return;

    const id = window.setTimeout(() => {
      setLocaleState(stored);
      document.cookie = `${LOCALE_COOKIE}=${stored}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    }, 0);
    return () => window.clearTimeout(id);
    // Run once on mount only — dependency array intentionally empty
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("locale", next);
        document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      }
      router.refresh();
    },
    [router]
  );

  const t = useCallback(
    (key: TranslationKey): string => dict[locale][key],
    [locale]
  );

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function useT() {
  return useContext(LocaleContext).t;
}
