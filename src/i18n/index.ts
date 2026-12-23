import { DEFAULT_LOCALE, HTML_LANG, LOCALES, type Locale } from "../config/site";
import en from "./en.json";
import zh from "./zh.json";

export type UiKey = keyof typeof en;

/** A Chinese value may be a string or an explicit English fallback rule. */
export type ZhEntry = string | { readonly fallback: "en" };

type Dictionary = Partial<Record<UiKey, ZhEntry>>;

const enDictionary: Record<UiKey, string> = en;
const zhDictionary = zh as Dictionary;

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function htmlLang(locale: Locale): string {
  return HTML_LANG[locale];
}

export function languageName(locale: Locale): string {
  return translate(locale, locale === "en" ? "lang.en" : "lang.zh");
}

/**
 * Resolve one public UI string. Missing Chinese values throw instead of
 * silently showing an empty label; use `scripts/check-i18n.mjs` to catch
 * gaps before build.
 */
export function translate(locale: Locale, key: UiKey): string {
  const english = enDictionary[key];
  if (locale === DEFAULT_LOCALE) {
    return english;
  }
  const entry = zhDictionary[key];
  if (typeof entry === "string" && entry.trim() !== "") {
    return entry;
  }
  if (entry !== null && typeof entry === "object" && entry.fallback === "en") {
    return english;
  }
  throw new Error(`Missing "${locale}" translation for UI key "${key}"`);
}

export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}/` : `/${locale}${clean}`;
}

export function alternateLocales(): readonly Locale[] {
  return LOCALES;
}

export type { Locale };
export { DEFAULT_LOCALE, LOCALES };
