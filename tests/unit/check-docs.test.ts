import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it } from "vitest";

const script = path.join(process.cwd(), "scripts", "check-docs.mjs");
const tempDirs: string[] = [];
const activeDocs = [
  "docs/DECISIONS.md",
  "docs/UNVERIFIED.md",
  "docs/PHASE-PROMPTS.md",
  "docs/koko-master-plan.md",
  "docs/koko-design.md",
  "docs/DESIGN.md",
  "docs/MOBILE-DESIGN.md",
  "docs/DATA-MODEL.md",
  "docs/SECURITY.md",
  "docs/DEPLOYMENT.md",
  "docs/runbook.md",
  "docs/OWNER-GUIDE.md",
];

async function fixture(status: string, skip?: string): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "koko-docs-"));
  tempDirs.push(root);
  await mkdir(path.join(root, "docs"));
  const files = ["AGENTS.md", "README-START-HERE.md", "STATUS.md", ...activeDocs];
  for (const file of files) {
    if (file === skip) {
      continue;
    }
    const content = file === "STATUS.md" ? status : "# placeholder\n";
    await writeFile(path.join(root, file), content);
  }
  return root;
}

function runCheck(root: string) {
  return spawnSync(process.execPath, [script, "--root", root], { encoding: "utf8" });
}

const goodStatus =
  "Phase: 1 scaffold | Task: 0.1 | Branch: main | Spec: V2.2\nNext: run the docs check.\n";

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("scripts/check-docs.mjs", () => {
  it("fails for a missing file and a broken STATUS.md line", async () => {
    const missing = await fixture(goodStatus, "docs/OWNER-GUIDE.md");
    const missingResult = runCheck(missing);
    expect(missingResult.status).toBe(1);
    expect(missingResult.stderr).toContain("Missing active file: docs/OWNER-GUIDE.md");

    const broken = await fixture("Phase: 1 scaffold | Task: | Branch: main\nNo next line.\n");
    const brokenResult = runCheck(broken);
    expect(brokenResult.status).toBe(1);
    expect(brokenResult.stderr).toContain('missing "task"');
    expect(brokenResult.stderr).toContain('"Next:" line');
  });
});
