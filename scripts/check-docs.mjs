#!/usr/bin/env node
/**
 * Document set check (Task 0.1).
 *
 * Fails when:
 * - an active specification file is missing;
 * - STATUS.md has no non-empty Phase, Task or Branch value, or no Next line;
 * - an active document points to docs/archive/ or mockups/v1-reference/
 *   without saying on the same line that it is historical only.
 *
 * Usage: node scripts/check-docs.mjs [--root path]
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

export const ACTIVE_FILES = [
  "AGENTS.md",
  "README-START-HERE.md",
  "STATUS.md",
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

const ARCHIVE_REF = /docs\/archive\/|mockups\/v1-reference\//;
const NEGATION =
  /historical|history only|not active|not approved|superseded|never follow|do not (read|use)|must not be used/i;

export function checkStatus(text) {
  const errors = [];
  const [first = "", ...rest] = text.split(/\r?\n/);
  const fields = {};
  for (const part of first.split("|")) {
    const match = /^\s*([A-Za-z]+):\s*(.*?)\s*$/.exec(part);
    if (match) {
      fields[match[1].toLowerCase()] = match[2];
    }
  }
  for (const key of ["phase", "task", "branch"]) {
    if (!fields[key]) {
      errors.push(
        `STATUS.md first line is missing "${key}" (expected: Phase: ... | Task: ... | Branch: ...).`,
      );
    }
  }
  const next = rest.find((line) => /^Next:/.test(line));
  if (!next || next.replace(/^Next:\s*/, "").trim() === "") {
    errors.push('STATUS.md is missing a non-empty "Next:" line.');
  }
  return errors;
}

export function checkArchiveReferences(file, text) {
  const errors = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (ARCHIVE_REF.test(line) && !NEGATION.test(line)) {
      errors.push(
        `${file}:${index + 1} points to an archived document without marking it as historical.`,
      );
    }
  }
  return errors;
}

function parseArgs(argv) {
  const options = { root: process.cwd() };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--root") {
      const value = argv[index + 1];
      if (!value) {
        throw new Error("Missing value for --root");
      }
      options.root = path.resolve(value);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return options;
}

async function main() {
  try {
    const options = parseArgs(process.argv.slice(2));
    const errors = [];
    let found = 0;

    for (const file of ACTIVE_FILES) {
      let text;
      try {
        text = await readFile(path.join(options.root, file), "utf8");
      } catch {
        errors.push(`Missing active file: ${file}`);
        continue;
      }
      found += 1;
      if (file === "STATUS.md") {
        errors.push(...checkStatus(text));
      }
      errors.push(...checkArchiveReferences(file, text));
    }

    if (errors.length > 0) {
      for (const error of errors) {
        console.error(`docs check failed: ${error}`);
      }
      process.exitCode = 1;
      return;
    }
    console.log(
      `docs check passed: ${found} active files found, STATUS.md fields present, no archive files referenced as current.`,
    );
  } catch (error) {
    console.error(`docs check failed: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  await main();
}
