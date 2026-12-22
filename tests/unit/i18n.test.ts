import { describe, expect, it } from "vitest";
import { alternateLocales, localePath, translate, type UiKey } from "../../src/i18n";
import en from "../../src/i18n/en.json";

describe("translations", () => {
  it("returns English strings for en", () => {
    expect(translate("en", "home.heading")).toBe(en["home.heading"]);
  });

  it("returns Simplified Chinese strings for zh", () => {
    const value = translate("zh", "home.heading");
    expect(value.length).toBeGreaterThan(0);
    expect(value).not.toBe(en["home.heading"]);
  });

  it("has a non-empty value for every key in both locales", () => {
    for (const key of Object.keys(en) as UiKey[]) {
      expect(translate("en", key).trim().length).toBeGreaterThan(0);
      expect(translate("zh", key).trim().length).toBeGreaterThan(0);
    }
  });

  it("throws for a missing translation so gaps fail loudly", () => {
    expect(() => translate("zh", "missing.key" as UiKey)).toThrow(/Missing "zh" translation/);
  });
});

describe("locale helpers", () => {
  it("builds locale-prefixed paths", () => {
    expect(localePath("en")).toBe("/en/");
    expect(localePath("zh")).toBe("/zh/");
    expect(localePath("zh", "/events/bali")).toBe("/zh/events/bali");
    expect(localePath("en", "events")).toBe("/en/events");
  });

  it("exposes only launch locales (no zh-Hant yet)", () => {
    expect([...alternateLocales()]).toEqual(["en", "zh"]);
  });
});
