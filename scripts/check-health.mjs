#!/usr/bin/env node
/**
 * Health endpoint monitor for `/api/health`.
 *
 * Usage: node scripts/check-health.mjs <health-url>
 *        HEALTH_URL=https://... node scripts/check-health.mjs
 *
 * Exits 0 only when the endpoint returns HTTP 200 JSON with status "ok".
 * Prints no response headers, tokens or account details.
 */
const url = process.argv[2] ?? process.env.HEALTH_URL;

if (!url) {
  console.error("Usage: node scripts/check-health.mjs <health-url> (or set HEALTH_URL)");
  process.exit(2);
}

const started = Date.now();
try {
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error("response is not JSON");
  }
  if (body === null || typeof body !== "object" || body.status !== "ok") {
    throw new Error("response status is not ok");
  }
  const service = typeof body.service === "string" ? body.service : "unknown";
  const version = typeof body.version === "string" ? body.version : "unknown";
  console.log(
    `OK ${response.status} service=${service} version=${version} in ${Date.now() - started} ms`,
  );
} catch (error) {
  console.error(`FAIL ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
