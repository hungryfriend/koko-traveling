#!/usr/bin/env node
/**
 * Worker name guard.
 *
 * Fails unless wrangler.jsonc targets `koko-v2-preview`. The production
 * Worker `koko` must not be deployed from this repository before owner
 * approval (docs/DEPLOYMENT.md).
 *
 * Usage: node scripts/check-worker-name.mjs [--config path]
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

export const EXPECTED_WORKER = "koko-v2-preview";

export function checkWorkerName(raw) {
  let config;
  try {
    config = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, ""));
  } catch (error) {
    return [`wrangler.jsonc is not valid JSONC: ${error instanceof Error ? error.message : error}`];
  }
  if (config.name === EXPECTED_WORKER) {
    return [];
  }
  return [
    `wrangler.jsonc name is "${config.name ?? "(missing)"}", expected "${EXPECTED_WORKER}". Production Worker "koko" must not be deployed before owner approval.`,
  ];
}

function parseArgs(argv) {
  const options = { config: path.resolve("wrangler.jsonc") };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--config") {
      const value = argv[index + 1];
      if (!value) {
        throw new Error("Missing value for --config");
      }
      options.config = path.resolve(value);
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
    let raw;
    try {
      raw = await readFile(options.config, "utf8");
    } catch {
      throw new Error(`Cannot read config: ${options.config}`);
    }
    const errors = checkWorkerName(raw);
    if (errors.length > 0) {
      for (const error of errors) {
        console.error(`worker name check failed: ${error}`);
      }
      process.exitCode = 1;
      return;
    }
    console.log(`worker name check passed: target Worker is ${EXPECTED_WORKER}.`);
  } catch (error) {
    console.error(`worker name check failed: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  await main();
}
