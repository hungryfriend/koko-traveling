import { describe, expect, it, vi } from "vitest";
import { handleRequest } from "../../worker/app";
import type { Env } from "../../worker/types";
import { SERVICE_NAME, SERVICE_VERSION } from "../../worker/version";

interface EnvOptions {
  assetsFetch?: (request: Request) => Promise<Response>;
}

function makeEnv(options: EnvOptions = {}): Env {
  const fetch = options.assetsFetch ?? (async () => new Response("asset", { status: 200 }));
  return { ASSETS: { fetch } as unknown as Fetcher };
}

function requestTo(path: string, method = "GET", init: RequestInit = {}): Request {
  return new Request(`https://koko-v2-preview.example.workers.dev${path}`, { method, ...init });
}

describe("GET /api/health", () => {
  it("returns healthy JSON with no secrets or account details", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const response = await handleRequest(requestTo("/api/health"), makeEnv());
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(response.headers.get("content-security-policy")).toContain("default-src 'none'");

    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toEqual({ status: "ok", service: SERVICE_NAME, version: SERVICE_VERSION });
    const serialized = JSON.stringify(body).toLowerCase();
    for (const forbidden of [
      "account",
      "token",
      "secret",
      "key",
      "email",
      "yoursmileistheremedy",
    ]) {
      expect(serialized).not.toContain(forbidden);
    }
  });

  it("answers HEAD without a body", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const response = await handleRequest(requestTo("/api/health", "HEAD"), makeEnv());
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects non-GET/HEAD methods with 405 and Allow", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      const response = await handleRequest(requestTo("/api/health", method), makeEnv());
      expect(response.status).toBe(405);
      expect(response.headers.get("allow")).toBe("GET, HEAD");
      const body = (await response.json()) as Record<string, unknown>;
      expect(body).toEqual({ error: "method_not_allowed" });
    }
  });
});

describe("API routing and static fallback", () => {
  it("returns JSON 404 for unknown API paths without calling assets", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const assetsFetch = vi.fn(async () => new Response("asset"));
    for (const path of ["/api", "/api/unknown", "/api/health/extra"]) {
      const response = await handleRequest(requestTo(path), makeEnv({ assetsFetch }));
      expect(response.status).toBe(404);
      expect(response.headers.get("content-type")).toBe("application/json; charset=utf-8");
      const body = (await response.json()) as Record<string, unknown>;
      expect(body).toEqual({ error: "not_found" });
    }
    expect(assetsFetch).not.toHaveBeenCalled();
  });

  it("serves non-API requests through the ASSETS binding", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const assetsFetch = vi.fn(async () => new Response("<html>asset</html>", { status: 200 }));
    const response = await handleRequest(
      requestTo("/en/"),
      makeEnv({ assetsFetch: assetsFetch as unknown as (request: Request) => Promise<Response> }),
    );
    expect(await response.text()).toBe("<html>asset</html>");
    expect(assetsFetch).toHaveBeenCalledTimes(1);
  });

  it("returns a generic 500 and logs a redacted error when the handler fails", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    const assetsFetch = vi.fn(async () => {
      throw new Error("upstream failed with Bearer super-secret-token-12345 user@example.com");
    });
    const response = await handleRequest(
      requestTo("/en/"),
      makeEnv({ assetsFetch: assetsFetch as unknown as (request: Request) => Promise<Response> }),
    );
    expect(response.status).toBe(500);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toEqual({ error: "internal_error" });
    expect(JSON.stringify(body)).not.toContain("super-secret");
    expect(errorLog).toHaveBeenCalledTimes(1);
    const logged = String(errorLog.mock.calls[0]?.[0] ?? "");
    expect(logged).toContain("request_failed");
    expect(logged).not.toContain("super-secret-token-12345");
    expect(logged).not.toContain("user@example.com");
  });
});
