import { emptyResponse, jsonResponse } from "./lib/http";
import { logError, logEvent } from "./lib/log";
import type { Env } from "./types";
import { SERVICE_NAME, SERVICE_VERSION } from "./version";

const HEALTH_ALLOW = "GET, HEAD";

function handleHealth(request: Request): Response {
  if (request.method === "GET") {
    return jsonResponse({ status: "ok", service: SERVICE_NAME, version: SERVICE_VERSION });
  }
  if (request.method === "HEAD") {
    return emptyResponse(200);
  }
  return jsonResponse({ error: "method_not_allowed" }, 405, { allow: HEALTH_ALLOW });
}

/**
 * API routes only. `/api/*` is the only pattern configured with
 * `run_worker_first`, so static assets normally never reach this code.
 * Non-API requests that do arrive here fall back to the ASSETS binding.
 */
export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  logEvent("worker_fetch", { path });

  try {
    if (path === "/api/health") {
      return handleHealth(request);
    }
    if (path === "/api" || path.startsWith("/api/")) {
      logEvent("api_not_found", { path });
      return jsonResponse({ error: "not_found" }, 404);
    }
    return await env.ASSETS.fetch(request);
  } catch (error) {
    logError("request_failed", error, { path });
    return jsonResponse({ error: "internal_error" }, 500);
  }
}
