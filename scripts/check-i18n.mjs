#!/usr/bin/env node
/**
 * i18n completeness check (Task 1.2).
 *
 * Fails when:
 * - an English UI key has no Simplified Chinese value and no explicit fallback;
 * - a Chinese value is empty or uses an unsupported shape;
 * - zh.json contains a key that does not exist in en.json;
 * - either dictionary is missing or is not a JSON object.
 *
 * A Chinese entry may be a non-empty string or exactly {"fallback": "en"}.
 * Usage: node scripts/check-i18n.mjs [--en path] [--zh path]
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function checkDictionaries(en, zh) {
  const errors = [];
  if (!isPlainObject(en)) {
    return ["English dictionary must be a JSON object."];
  }
  if (!isPlainObject(zh)) {
    return ["Simplified Chinese dictionary must be a JSON object."];
  }

  for (const [key, value] of Object.entries(en)) {
    if (typeof value !== "string" || value.trim() === "") {
      errors.push(`en: "${key}" must be a non-empty string.`);
    }
    const entry = zh[key];
    if (entry === undefined) {
      errors.push(
        `zh: missing key "${key}". Add a Simplified Chinese value or {"fallback": "en"}.`,
      );
      continue;
    }
    if (typeof entry === "string") {
      if (entry.trim() === "") {
        errors.push(`zh: "${key}" is empty. Add a value or {"fallback": "en"}.`);
      }
      continue;
    }
    if (
      isPlainObject(entry) &&
      Object.keys(entry).length === 1 &&
      typeof entry.fallback === "string" &&
      entry.fallback === "en"
    ) {
      continue;
    }
    errors.push(`zh: "${key}" must be a non-empty string or {"fallback": "en"}.`);
  }

  for (const key of Object.keys(zh)) {
    if (!(key in en)) {
      errors.push(`zh: key "${key}" does not exist in en.json.`);
    }
  }
  return errors;
}

function parseArgs(argv) {
  const options = {
    en: path.resolve("src/i18n/en.json"),
    zh: path.resolve("src/i18n/zh.json"),
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--en" || arg === "--zh") {
      const value = argv[index + 1];
      if (!value) {
        throw new Error(`Missing value for ${arg}`);
      }
      options[arg.slice(2)] = path.resolve(value);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return options;
}

async function readJson(filePath) {
  let text;
  try {
    text = await readFile(filePath, "utf8");
  } catch {
    throw new Error(`Cannot read dictionary: ${filePath}`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(
      `Invalid JSON in ${filePath}: ${error instanceof Error ? error.message : error}`,
    );
  }
}

async function main() {
  try {
    const options = parseArgs(process.argv.slice(2));
    const [en, zh] = await Promise.all([readJson(options.en), readJson(options.zh)]);
    const errors = checkDictionaries(en, zh);
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(`i18n check failed: ${error}`);
      }
      process.exitCode = 1;
      return;
    }
    console.log(
      `i18n check passed: ${Object.keys(en).length} English keys, ${Object.keys(zh).length} Chinese entries.`,
    );
  } catch (error) {
    console.error(`i18n check failed: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  await main();
}
