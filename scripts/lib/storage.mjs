import { createHash } from "node:crypto";
import path from "node:path";

/** Read Storage API settings from the environment. Values are never printed. */
export function readStorageConfig(env = process.env) {
  const baseUrl = (env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (env.SUPABASE_SERVICE_ROLE_KEY ?? env.SUPABASE_SECRET_KEY ?? "").trim();
  if (
    !/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?$/.test(baseUrl) &&
    !/^http:\/\/(127\.0\.0\.1|localhost)(?::\d+)?$/.test(baseUrl)
  ) {
    throw new Error("SUPABASE_URL must be an https URL (or a local http URL for tests)");
  }
  if (key === "") {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) is not set");
  }
  return { baseUrl, key };
}

export function sha256Hex(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

/** Encode each path segment but keep "/" separators. */
export function encodeObjectPath(objectPath) {
  return objectPath.split("/").map(encodeURIComponent).join("/");
}

/** Validate an object path from a manifest before using it on disk. */
export function assertSafeObjectPath(objectPath) {
  if (typeof objectPath !== "string" || objectPath.length === 0 || objectPath.length > 400) {
    throw new Error("Invalid object path");
  }
  if (objectPath.includes("\\") || objectPath.includes("\0") || objectPath.startsWith("/")) {
    throw new Error(`Unsafe object path: ${objectPath}`);
  }
  const segments = objectPath.split("/");
  for (const segment of segments) {
    if (segment === "" || segment === "." || segment === "..") {
      throw new Error(`Unsafe object path: ${objectPath}`);
    }
  }
  return segments;
}

/** Join a manifest path below a base directory and refuse traversal. */
export function safeJoin(baseDir, objectPath) {
  const segments = assertSafeObjectPath(objectPath);
  const base = path.resolve(baseDir);
  const target = path.resolve(base, ...segments);
  const relative = path.relative(base, target);
  if (relative === "" || relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Unsafe object path: ${objectPath}`);
  }
  return target;
}

/**
 * Thin Storage REST client. Only the status code is included in errors so keys
 * and object contents never reach logs.
 */
export function createStorageClient({ baseUrl, key, fetchImpl = fetch }) {
  async function request(method, apiPath, { headers = {}, body, raw = false } = {}) {
    const response = await fetchImpl(`${baseUrl}${apiPath}`, {
      method,
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        ...headers,
      },
      body,
    });
    if (!response.ok) {
      throw new Error(`${method} ${apiPath} failed with HTTP ${response.status}`);
    }
    return raw ? response : response.status === 204 ? null : response.json();
  }

  return {
    listBuckets() {
      return request("GET", "/storage/v1/bucket");
    },
    async createBucket(config) {
      return request("POST", "/storage/v1/bucket", {
        headers: { "content-type": "application/json" },
        body: JSON.stringify(config),
      });
    },
    async updateBucket(id, config) {
      return request("PUT", `/storage/v1/bucket/${encodeURIComponent(id)}`, {
        headers: { "content-type": "application/json" },
        body: JSON.stringify(config),
      });
    },
    listObjects(bucket, prefix = "") {
      return request("POST", `/storage/v1/object/list/${encodeURIComponent(bucket)}`, {
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prefix, limit: 1000, offset: 0 }),
      });
    },
    async downloadObject(bucket, objectPath) {
      const response = await request(
        "GET",
        `/storage/v1/object/${encodeURIComponent(bucket)}/${encodeObjectPath(objectPath)}`,
        { raw: true },
      );
      return {
        buffer: Buffer.from(await response.arrayBuffer()),
        contentType: response.headers.get("content-type") ?? "",
      };
    },
    async uploadObject(bucket, objectPath, buffer, contentType) {
      return request(
        "POST",
        `/storage/v1/object/${encodeURIComponent(bucket)}/${encodeObjectPath(objectPath)}`,
        {
          headers: {
            "content-type": contentType || "application/octet-stream",
            "x-upsert": "true",
          },
          body: buffer,
        },
      );
    },
  };
}
