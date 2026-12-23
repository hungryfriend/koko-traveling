import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it } from "vitest";

const script = path.join(process.cwd(), "scripts", "check-i18n.mjs");
const tempDirs: string[] = [];

async function fixture(en: unknown, zh: unknown): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "koko-i18n-"));
  tempDirs.push(dir);
  await writeFile(path.join(dir, "en.json"), JSON.stringify(en));
  await writeFile(path.join(dir, "zh.json"), JSON.stringify(zh));
  return dir;
}

function runCheck(dir: string) {
  return spawnSync(
    process.execPath,
    [script, "--en", path.join(dir, "en.json"), "--zh", path.join(dir, "zh.json")],
    { encoding: "utf8" },
  );
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("scripts/check-i18n.mjs", () => {
  it("passes for complete dictionaries and explicit fallbacks", async () => {
    const dir = await fixture(
      { "home.heading": "Bali, happening now.", "events.heading": "Events" },
      { "home.heading": "巴厘岛，正在发生。", "events.heading": { fallback: "en" } },
    );
    const result = runCheck(dir);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("i18n check passed");
  });

  it("fails when a Chinese value is missing", async () => {
    const dir = await fixture(
      { "home.heading": "Bali, happening now.", "events.heading": "Events" },
      { "home.heading": "巴厘岛，正在发生。" },
    );
    const result = runCheck(dir);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('missing key "events.heading"');
  });

  it("fails for empty values, invalid fallbacks and unknown keys", async () => {
    const dir = await fixture(
      { a: "A", b: "B", c: "C" },
      { a: "  ", b: { fallback: "zh" }, c: "C", extra: "多余" },
    );
    const result = runCheck(dir);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('zh: "a" is empty');
    expect(result.stderr).toContain('zh: "b" must be a non-empty string or {"fallback": "en"}');
    expect(result.stderr).toContain('zh: key "extra" does not exist in en.json');
  });
});
