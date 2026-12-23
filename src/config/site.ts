export const SITE_NAME = "Koko Traveling";

export const DEFAULT_LOCALE = "en";

export const LOCALES = ["en", "zh"] as const;

export type Locale = (typeof LOCALES)[number];

export const HTML_LANG: Record<Locale, string> = {
  en: "en",
  zh: "zh-Hans",
};

export const PRODUCTION_URL = "https://koko.yoursmileistheremedy.workers.dev";

interface SiteEnv {
  readonly PUBLIC_SITE_URL?: string;
}

/**
 * Public site origin for canonical and hreflang links.
 * Override with PUBLIC_SITE_URL (for example the preview Worker URL) at build time.
 */
export function getSiteUrl(env?: SiteEnv): string {
  const runtimeEnv = env ?? (import.meta as unknown as { env?: SiteEnv }).env;
  const override = runtimeEnv?.PUBLIC_SITE_URL;
  const value = typeof override === "string" && override.trim() !== "" ? override : PRODUCTION_URL;
  return value.replace(/\/+$/, "");
}
