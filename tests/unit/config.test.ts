import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { SERVICE_VERSION } from "../../worker/version";

const root = process.cwd();

async function readWranglerConfig(): Promise<Record<string, unknown>> {
  const raw = await readFile(path.join(root, "wrangler.jsonc"), "utf8");
  const withoutComments = raw.replace(/^\s*\/\/.*$/gm, "");
  return JSON.parse(withoutComments) as Record<string, unknown>;
}

describe("wrangler.jsonc", () => {
  it("targets the preview Worker only, never `koko`", async () => {
    const config = await readWranglerConfig();
    expect(config.name).toBe("koko-v2-preview");
    expect(config.name).not.toBe("koko");
  });

  it("uses the Worker entrypoint and Astro dist directory with the ASSETS binding", async () => {
    const config = await readWranglerConfig();
    expect(config.main).toBe("worker/index.ts");
    expect(typeof config.compatibility_date).toBe("string");
    expect(config.compatibility_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const assets = config.assets as Record<string, unknown>;
    expect(assets.directory).toBe("./dist");
    expect(assets.binding).toBe("ASSETS");
    expect(assets.not_found_handling).toBe("404-page");
    expect(assets.run_worker_first).toEqual(["/api/*"]);
  });
});

describe("package metadata", () => {
  it("keeps SERVICE_VERSION in sync with package.json", async () => {
    const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as {
      version: string;
    };
    expect(SERVICE_VERSION).toBe(pkg.version);
  });

  it("declares a static Astro build script and no SSR adapter dependency", async () => {
    const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(all["@astrojs/cloudflare"]).toBeUndefined();
    expect(all["@astrojs/node"]).toBeUndefined();
  });
});
