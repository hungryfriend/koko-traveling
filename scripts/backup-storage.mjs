#!/usr/bin/env node
/**
 * Back up every Supabase Storage object (bytes + metadata + checksums).
 *
 * Usage:
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<secret> \
 *     node scripts/backup-storage.mjs [--out backups/storage-<timestamp>]
 *
 * The service-role/secret key is read from the environment only. It is never
 * printed, stored in the manifest or written to logs. Database dumps do NOT
 * include Storage object bytes; run scripts/backup-db.sh as well.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { createStorageClient, readStorageConfig, safeJoin, sha256Hex } from "./lib/storage.mjs";

function parseOutDir(argv) {
  const index = argv.indexOf("--out");
  if (index === -1) {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..+$/, "Z");
    return `backups/storage-${stamp}`;
  }
  const value = argv[index + 1];
  if (!value) {
    throw new Error("Missing value for --out");
  }
  return value;
}

export async function backupStorage({ baseUrl, key, outDir, fetchImpl = fetch }) {
  const client = createStorageClient({ baseUrl, key, fetchImpl });
  const buckets = await client.listBuckets();
  const manifestBuckets = [];
  const objects = [];
  let totalBytes = 0;

  for (const bucket of buckets) {
    manifestBuckets.push({
      id: bucket.id,
      name: bucket.name,
      public: Boolean(bucket.public),
      file_size_limit: bucket.file_size_limit ?? null,
      allowed_mime_types: bucket.allowed_mime_types ?? null,
    });

    const queue = [""];
    while (queue.length > 0) {
      const prefix = queue.shift();
      const entries = await client.listObjects(bucket.id, prefix);
      for (const entry of entries) {
        const entryPath = prefix === "" ? entry.name : `${prefix}/${entry.name}`;
        if (entry.id === null || entry.id === undefined) {
          queue.push(entryPath);
          continue;
        }
        const { buffer, contentType } = await client.downloadObject(bucket.id, entryPath);
        const target = safeJoin(path.join(outDir, bucket.id), entryPath);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, buffer);
        const sha256 = sha256Hex(buffer);
        objects.push({
          bucket: bucket.id,
          path: entryPath,
          size: buffer.length,
          sha256,
          contentType: contentType.split(";")[0]?.trim() || "application/octet-stream",
        });
        totalBytes += buffer.length;
      }
    }
  }

  const manifest = {
    formatVersion: 1,
    tool: "koko-traveling backup-storage",
    createdAt: new Date().toISOString(),
    buckets: manifestBuckets,
    objects,
  };
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

  return {
    outDir,
    bucketCount: manifestBuckets.length,
    objectCount: objects.length,
    totalBytes,
    manifest,
  };
}

async function main() {
  try {
    const outDir = parseOutDir(process.argv.slice(2));
    const { baseUrl, key } = readStorageConfig();
    const summary = await backupStorage({ baseUrl, key, outDir });
    console.log(
      `Storage backup written to ${summary.outDir}: ${summary.bucketCount} bucket(s), ${summary.objectCount} object(s), ${summary.totalBytes} bytes.`,
    );
  } catch (error) {
    console.error(`Storage backup failed: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  await main();
}

export { readFile };
