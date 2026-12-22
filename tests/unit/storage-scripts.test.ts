import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it } from "vitest";

const FAKE_KEY = "test-service-key-not-a-real-credential";
const backupScript = path.join(process.cwd(), "scripts", "backup-storage.mjs");
const restoreScript = path.join(process.cwd(), "scripts", "restore-storage.mjs");

interface BucketState {
  id: string;
  name: string;
  public: boolean;
  file_size_limit: number | null;
  allowed_mime_types: string[] | null;
}

interface FakeStorage {
  url: string;
  bucket: BucketState;
  objects: Map<string, { buffer: Buffer; contentType: string }>;
  close(): Promise<void>;
}

const servers: FakeStorage[] = [];
const tempDirs: string[] = [];

function readBody(request: http.IncomingMessage): Promise<Buffer> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => resolve(Buffer.concat(chunks)));
  });
}

async function startFakeStorage(): Promise<FakeStorage> {
  const bucket: BucketState = {
    id: "media",
    name: "media",
    public: false,
    file_size_limit: 10485760,
    allowed_mime_types: ["image/webp", "image/png"],
  };
  const objects = new Map<string, { buffer: Buffer; contentType: string }>();
  let idCounter = 0;

  const server = http.createServer(async (request, response) => {
    const method = request.method ?? "GET";
    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    const segments = url.pathname
      .split("/")
      .filter((segment) => segment !== "")
      .map((segment) => decodeURIComponent(segment));

    if (
      request.headers.apikey !== FAKE_KEY ||
      request.headers.authorization !== `Bearer ${FAKE_KEY}`
    ) {
      response.writeHead(401, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "unauthorized" }));
      return;
    }

    // Bucket endpoints
    if (segments[0] === "storage" && segments[1] === "v1" && segments[2] === "bucket") {
      if (method === "GET" && segments.length === 3) {
        response.writeHead(200, { "content-type": "application/json" });
        response.end(JSON.stringify([bucket]));
        return;
      }
      if (method === "POST" && segments.length === 3) {
        const body = JSON.parse((await readBody(request)).toString("utf8")) as BucketState;
        response.writeHead(200, { "content-type": "application/json" });
        response.end(JSON.stringify(body));
        return;
      }
      if (method === "PUT" && segments.length === 4) {
        const body = JSON.parse((await readBody(request)).toString("utf8")) as BucketState;
        Object.assign(bucket, body);
        response.writeHead(200, { "content-type": "application/json" });
        response.end(JSON.stringify(bucket));
        return;
      }
    }

    // List objects
    if (
      method === "POST" &&
      segments[0] === "storage" &&
      segments[1] === "v1" &&
      segments[2] === "object" &&
      segments[3] === "list" &&
      segments.length === 5
    ) {
      const body = JSON.parse((await readBody(request)).toString("utf8")) as { prefix?: string };
      const prefix = body.prefix ?? "";
      const base = prefix === "" ? "" : `${prefix}/`;
      const folders = new Set<string>();
      const files: Array<Record<string, unknown>> = [];
      for (const objectPath of objects.keys()) {
        if (!objectPath.startsWith(base)) {
          continue;
        }
        const rest = objectPath.slice(base.length);
        const slash = rest.indexOf("/");
        if (slash === -1) {
          idCounter += 1;
          files.push({
            name: rest,
            id: `object-${idCounter}`,
            metadata: { size: objects.get(objectPath)?.buffer.length },
          });
        } else {
          folders.add(rest.slice(0, slash));
        }
      }
      const entries = [
        ...[...folders].sort().map((name) => ({ name, id: null, metadata: null })),
        ...files,
      ];
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify(entries));
      return;
    }

    // Object download / upload
    if (
      segments[0] === "storage" &&
      segments[1] === "v1" &&
      segments[2] === "object" &&
      segments.length >= 5
    ) {
      const objectPath = segments.slice(4).join("/");
      if (method === "GET") {
        const entry = objects.get(objectPath);
        if (!entry) {
          response.writeHead(404, { "content-type": "application/json" });
          response.end(JSON.stringify({ error: "not_found" }));
          return;
        }
        response.writeHead(200, { "content-type": entry.contentType });
        response.end(entry.buffer);
        return;
      }
      if (method === "POST") {
        const buffer = await readBody(request);
        objects.set(objectPath, {
          buffer,
          contentType: request.headers["content-type"] ?? "application/octet-stream",
        });
        response.writeHead(200, { "content-type": "application/json" });
        response.end(JSON.stringify({ Key: `media/${objectPath}` }));
        return;
      }
    }

    response.writeHead(404, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: "not_found" }));
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const address = server.address() as AddressInfo;
  const fake: FakeStorage = {
    url: `http://127.0.0.1:${address.port}`,
    bucket,
    objects,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
  servers.push(fake);
  return fake;
}

function runScript(
  script: string,
  args: string[],
  env: Record<string, string>,
): Promise<{ status: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [script, ...args], {
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "koko-storage-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => server.close()));
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("Storage backup and restore scripts", () => {
  it("backs up bytes, metadata and checksums, then restores and verifies them", async () => {
    const storage = await startFakeStorage();
    const hero = Buffer.from("fake-webp-bytes-hero");
    const poster = Buffer.from("fake-png-bytes-poster");
    storage.objects.set("public/hero.webp", { buffer: hero, contentType: "image/webp" });
    storage.objects.set("nested/deep/poster.png", { buffer: poster, contentType: "image/png" });

    const outDir = path.join(await makeTempDir(), "backup");
    const env = { SUPABASE_URL: storage.url, SUPABASE_SERVICE_ROLE_KEY: FAKE_KEY };
    const backup = await runScript(backupScript, ["--out", outDir], env);
    expect(backup.stderr).toBe("");
    expect(backup.status).toBe(0);
    expect(backup.stdout).toContain("1 bucket(s), 2 object(s)");
    expect(backup.stdout).not.toContain(FAKE_KEY);

    const manifestText = await readFile(path.join(outDir, "manifest.json"), "utf8");
    expect(manifestText).not.toContain(FAKE_KEY);
    const manifest = JSON.parse(manifestText) as {
      objects: Array<{ path: string; size: number; sha256: string }>;
    };
    expect(manifest.objects.map((object) => object.path).sort()).toEqual([
      "nested/deep/poster.png",
      "public/hero.webp",
    ]);
    expect(manifest.objects.every((object) => /^[a-f0-9]{64}$/.test(object.sha256))).toBe(true);
    expect(await readFile(path.join(outDir, "media", "public", "hero.webp"))).toEqual(hero);

    // Simulate data loss in the target, then restore from the backup.
    storage.objects.clear();
    storage.bucket.public = true;
    const restore = await runScript(restoreScript, ["--in", outDir], env);
    expect(restore.status).toBe(0);
    expect(restore.stdout).toContain("2 object(s)");
    expect(restore.stdout).toContain("all checksums match");
    expect(restore.stdout).not.toContain(FAKE_KEY);
    expect(storage.bucket.public).toBe(false);
    expect(storage.objects.get("public/hero.webp")?.buffer).toEqual(hero);
    expect(storage.objects.get("nested/deep/poster.png")?.buffer).toEqual(poster);
  });

  it("rejects a tampered backup file before uploading anything", async () => {
    const storage = await startFakeStorage();
    storage.objects.set("public/hero.webp", {
      buffer: Buffer.from("original-bytes"),
      contentType: "image/webp",
    });
    const outDir = path.join(await makeTempDir(), "backup");
    const env = { SUPABASE_URL: storage.url, SUPABASE_SERVICE_ROLE_KEY: FAKE_KEY };
    expect((await runScript(backupScript, ["--out", outDir], env)).status).toBe(0);

    await writeFile(path.join(outDir, "media", "public", "hero.webp"), "tampered-bytes");
    storage.objects.clear();
    const restore = await runScript(restoreScript, ["--in", outDir], env);
    expect(restore.status).toBe(1);
    expect(restore.stderr).toContain("Checksum mismatch for local file");
    expect(storage.objects.size).toBe(0);
  });

  it("rejects path traversal in a manifest without touching the filesystem", async () => {
    const storage = await startFakeStorage();
    const dir = await makeTempDir();
    const manifest = {
      formatVersion: 1,
      buckets: [
        {
          id: "media",
          name: "media",
          public: false,
          file_size_limit: null,
          allowed_mime_types: null,
        },
      ],
      objects: [
        {
          bucket: "media",
          path: "../escape.txt",
          size: 1,
          sha256: "0".repeat(64),
          contentType: "text/plain",
        },
      ],
    };
    await writeFile(path.join(dir, "manifest.json"), JSON.stringify(manifest));
    const restore = await runScript(restoreScript, ["--in", dir], {
      SUPABASE_URL: storage.url,
      SUPABASE_SERVICE_ROLE_KEY: FAKE_KEY,
    });
    expect(restore.status).toBe(1);
    expect(restore.stderr).toContain("Unsafe object path");
  });

  it("fails with a clear message when the service key is missing", async () => {
    const outDir = path.join(await makeTempDir(), "backup");
    const result = await runScript(backupScript, ["--out", outDir], {
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "",
      SUPABASE_SECRET_KEY: "",
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("is not set");
  });
});
