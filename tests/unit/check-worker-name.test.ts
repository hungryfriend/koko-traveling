import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it } from "vitest";

const script = path.join(process.cwd(), "scripts", "check-worker-name.mjs");
const tempDirs: string[] = [];

function runCheck(config?: string) {
  const args = config ? [script, "--config", config] : [script];
  return spawnSync(process.execPath, args, { encoding: "utf8" });
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("scripts/check-worker-name.mjs", () => {
  it("passes for koko-v2-preview and fails for koko", async () => {
    const real = runCheck();
    expect(real.status).toBe(0);
    expect(real.stdout).toContain("target Worker is koko-v2-preview");

    const dir = await mkdtemp(path.join(tmpdir(), "koko-worker-name-"));
    tempDirs.push(dir);
    const wrong = path.join(dir, "wrangler.jsonc");
    await writeFile(wrong, '{\n  // comment\n  "name": "koko"\n}\n');
    const bad = runCheck(wrong);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('name is "koko"');
    expect(bad.stderr).toContain("koko-v2-preview");
  });
});
