import type { Locale } from "../config/site";
import { localePath, translate } from "../i18n";

export type ProductNavKey = "events" | "calendar" | "stories" | "about";

export interface ProductNavLink {
  label: string;
  href: string;
  current?: boolean;
}

/** Planned Phase 3 destinations for the style-guide navigation previews. */
export function productLinks(locale: Locale, current?: ProductNavKey): ProductNavLink[] {
  return [
    {
      label: translate(locale, "nav.events"),
      href: localePath(locale, "/events/"),
      current: current === "events",
    },
    {
      label: translate(locale, "nav.calendar"),
      href: localePath(locale, "/events/#calendar"),
      current: current === "calendar",
    },
    {
      label: translate(locale, "nav.stories"),
      href: localePath(locale, "/stories/"),
      current: current === "stories",
    },
    {
      label: translate(locale, "nav.about"),
      href: localePath(locale, "/about/"),
      current: current === "about",
    },
  ];
}
