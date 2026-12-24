import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function toLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  const channels = [0, 2, 4].map((index) => Number.parseInt(clean.slice(index, index + 2), 16));
  const [r = 0, g = 0, b = 0] = channels.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

async function loadTokens(): Promise<Record<string, string>> {
  const css = await readFile(path.join(root, "src", "styles", "tokens.css"), "utf8");
  const tokens: Record<string, string> = {};
  for (const match of css.matchAll(
    /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6}|var\(--[a-z0-9-]+\))\s*;/g,
  )) {
    const [, name, value] = match;
    if (name && value) {
      tokens[name] = value;
    }
  }
  return tokens;
}

async function listFiles(dir: string, extension: string): Promise<string[]> {
  const entries = await readdir(path.join(root, dir), { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFiles(relative, extension)));
    } else if (entry.name.endsWith(extension)) {
      files.push(relative);
    }
  }
  return files;
}

describe("design tokens", () => {
  it("computes known WCAG contrast ratios", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#777777", "#ffffff")).toBeGreaterThan(4.4);
    expect(contrastRatio("#777777", "#ffffff")).toBeLessThan(4.6);
  });

  it("meets WCAG 2.2 AA for text and accent pairs", async () => {
    const tokens = await loadTokens();
    const token = (name: string): string => {
      let value = tokens[name];
      for (let depth = 0; value?.startsWith("var(--") && depth < 5; depth += 1) {
        const alias = /^var\(--([a-z0-9-]+)\)$/.exec(value)?.[1];
        value = alias ? tokens[alias] : undefined;
      }
      if (!value || !value.startsWith("#")) {
        throw new Error(`Missing or unresolvable token --${name}`);
      }
      return value;
    };
    const darkSurfaces = [
      "night-990",
      "night-950",
      "night-900",
      "jungle-850",
      "jungle-800",
      "jungle-700",
    ];
    const failures: string[] = [];
    const requirePairs = (foreground: string, backgrounds: string[], minimum: number) => {
      for (const background of backgrounds) {
        const ratio = contrastRatio(token(foreground), token(background));
        if (ratio < minimum) {
          failures.push(`${foreground} on ${background}: ${ratio.toFixed(2)} < ${minimum}`);
        }
      }
    };

    for (const textToken of ["ivory-100", "ivory-300", "muted-400", "gold-500", "gold-300"]) {
      requirePairs(textToken, darkSurfaces, 4.5);
    }
    for (const textToken of ["copper-500", "copper-400"]) {
      requirePairs(textToken, ["night-990", "night-950", "night-900"], 4.5);
    }
    requirePairs("ink-on-paper", ["paper-accent"], 4.5);
    for (const surface of ["gold-500", "gold-300", "copper-500", "copper-400"]) {
      requirePairs("night-990", [surface], 4.5);
    }
    for (const status of [
      "status-success",
      "status-warning",
      "status-danger",
      "status-info",
      "status-neutral",
    ]) {
      requirePairs(status, darkSurfaces, 4.5);
    }
    // UI borders and controls need 3:1 against adjacent dark surfaces.
    requirePairs("line-strong", ["night-950", "jungle-850", "jungle-800"], 3);
    requirePairs("gold-300", ["night-950", "jungle-850", "jungle-800"], 3);

    expect(failures).toEqual([]);
  });

  it("keeps colours in tokens.css and uses no backdrop-filter or inline styles", async () => {
    const componentFiles = ["src/styles/global.css", "src/styles/components.css"];
    for (const file of componentFiles) {
      const css = await readFile(path.join(root, file), "utf8");
      expect(css, `${file} contains a hard-coded colour`).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(css, `${file} uses backdrop-filter`).not.toMatch(/backdrop-filter/i);
    }
    for (const file of await listFiles("src", ".astro")) {
      const source = await readFile(path.join(root, file), "utf8");
      expect(source, `${file} contains an inline style attribute`).not.toMatch(/\sstyle\s*=/);
    }
  });

  it("ships every preloaded font and its licence file", async () => {
    const css = await readFile(path.join(root, "src", "styles", "tokens.css"), "utf8");
    const fontFiles = [...css.matchAll(/url\("(\/fonts\/[^"]+)"\)/g)].map((match) => match[1]);
    expect(fontFiles.length).toBeGreaterThanOrEqual(5);
    for (const fontFile of fontFiles) {
      if (!fontFile) {
        continue;
      }
      expect(existsSync(path.join(root, "public", fontFile)), `${fontFile} is missing`).toBe(true);
    }
    for (const licence of ["Fraunces-OFL.txt", "Manrope-OFL.txt", "IBMPlexMono-OFL.txt"]) {
      expect(
        existsSync(path.join(root, "public", "fonts", "licenses", licence)),
        `${licence} is missing`,
      ).toBe(true);
    }
  });
});
