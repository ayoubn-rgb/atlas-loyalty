// Server-only helpers — cookies() from next/headers is not callable from
// the client, so importing this file into a client bundle would throw
// on use anyway.
import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  serverT,
  type Locale,
} from "./i18n-dict";

/** Reads the current locale from the request's cookie, or DEFAULT_LOCALE. */
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const val = cookieStore.get(LOCALE_COOKIE)?.value;
  return val === "en" || val === "fr" ? val : DEFAULT_LOCALE;
}

/** Locale + a bound translator for use inside server components. */
export async function getT() {
  const locale = await getLocale();
  return { locale, t: serverT(locale) };
}
