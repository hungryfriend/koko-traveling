import type { IconName } from "../components/ui/icons";

export const CATEGORY_KEYS = [
  "culture",
  "music",
  "food",
  "art",
  "nature",
  "sports",
  "community",
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_ICONS: Record<CategoryKey, IconName> = {
  culture: "compass",
  music: "music",
  food: "utensils",
  art: "palette",
  nature: "leaf",
  sports: "activity",
  community: "users",
};
