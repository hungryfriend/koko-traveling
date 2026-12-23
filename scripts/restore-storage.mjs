#!/usr/bin/env node
/**
 * Restore Supabase Storage objects from a backup-storage.mjs directory.
 *
 * Usage:
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<secret> \
 *     node scripts/restore-storage.mjs --in backups/storage-<timestamp>
 *
 * - Verifies every local file against the manifest checksum before upload.
 * - Creates missing buckets with the manifest settings and updates existing
 *   buckets to the manifest settings.
 * - Re-downloads every uploaded object and verifies its checksum.
 * - The service-role/secret key is read from the environment only.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { createStorageClient, readStorageConfig, safeJoin, sha256Hex } from "./lib/storage.mjs";

function parseArgs(argv) {
  const index = argv.indexOf("--in");
  if (index === -1 || !argv[index + 1]) {
    throw new Error("Usage: node scripts/restore-storage.mjs --in <backup-dir>");
  }
  return argv[index + 1];
}

export function validateManifest(manifest) {
  if (
    manifest === null ||
    typeof manifest !== "object" ||
    manifest.formatVersion !== 1 ||
    !Array.isArray(manifest.buckets) ||
    !Array.isArray(manifest.objects)
  ) {
    throw new Error("Invalid storage backup manifest");
  }
  const bucketIds = new Set();
  for (const bucket of manifest.buckets) {
    if (!bucket || typeof bucket.id !== "string" || bucket.id === "") {
      throw new Error("Invalid bucket entry in manifest");
    }
    bucketIds.add(bucket.id);
  }
  for (const object of manifest.objects) {
    if (
      !object ||
      typeof object.bucket !== "string" ||
      typeof object.path !== "string" ||
      typeof object.sha256 !== "string" ||
      typeof object.size !== "number" ||
      !bucketIds.has(object.bucket)
    ) {
      throw new Error("Invalid object entry in manifest");
    }
  }
  return manifest;
}

export async function restoreStorage({ baseUrl, key, inDir, fetchImpl = fetch }) {
  const manifest = validateManifest(
    JSON.parse(await readFile(path.join(inDir, "manifest.json"), "utf8")),
  );
  const client = createStorageClient({ baseUrl, key, fetchImpl });

  // 1. Verify local files before changing the target.
  const contents = new Map();
  for (const object of manifest.objects) {
    const file = safeJoin(path.join(inDir, object.bucket), object.path);
    const buffer = await readFile(file);
    if (buffer.length !== object.size || sha256Hex(buffer) !== object.sha256) {
      throw new Error(`Checksum mismatch for local file: ${object.bucket}/${object.path}`);
    }
    contents.set(`${object.bucket}\u0000${object.path}`, buffer);
  }

  // 2. Ensure buckets exist with the manifest settings.
  const existing = new Set((await client.listBuckets()).map((bucket) => bucket.id));
  for (const bucket of manifest.buckets) {
    const config = {
      id: bucket.id,
      name: bucket.name,
      public: Boolean(bucket.public),
      file_size_limit: bucket.file_size_limit ?? null,
      allowed_mime_types: bucket.allowed_mime_types ?? null,
    };
    if (existing.has(bucket.id)) {
      await client.updateBucket(bucket.id, config);
    } else {
      await client.createBucket(config);
    }
  }

  // 3. Upload every object.
  for (const object of manifest.objects) {
    const buffer = contents.get(`${object.bucket}\u0000${object.path}`);
    await client.uploadObject(object.bucket, object.path, buffer, object.contentType);
  }

  // 4. Verify uploaded bytes by downloading them again.
  let totalBytes = 0;
  for (const object of manifest.objects) {
    const { buffer } = await client.downloadObject(object.bucket, object.path);
    if (buffer.length !== object.size || sha256Hex(buffer) !== object.sha256) {
      throw new Error(`Checksum mismatch after upload: ${object.bucket}/${object.path}`);
    }
    totalBytes += buffer.length;
  }

  return {
    inDir,
    bucketCount: manifest.buckets.length,
    objectCount: manifest.objects.length,
    totalBytes,
  };
}

async function main() {
  try {
    const inDir = parseArgs(process.argv.slice(2));
    const { baseUrl, key } = readStorageConfig();
    const summary = await restoreStorage({ baseUrl, key, inDir });
    console.log(
      `Storage restore verified in ${summary.inDir}: ${summary.bucketCount} bucket(s), ${summary.objectCount} object(s), ${summary.totalBytes} bytes, all checksums match.`,
    );
  } catch (error) {
    console.error(`Storage restore failed: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  await main();
}

export { mkdir, writeFile };
