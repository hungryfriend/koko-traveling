import { spawn } from "node:child_process";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it } from "vitest";

const script = path.join(process.cwd(), "scripts", "check-health.mjs");
const servers: http.Server[] = [];

function startServer(status: number, body: string): Promise<string> {
  return new Promise((resolve) => {
    const server = http.createServer((_request, response) => {
      response.writeHead(status, { "content-type": "application/json" });
      response.end(body);
    });
    servers.push(server);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address() as AddressInfo;
      resolve(`http://127.0.0.1:${address.port}/api/health`);
    });
  });
}

function runCheck(url: string): Promise<{ status: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [script, url], { stdio: ["ignore", "pipe", "pipe"] });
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

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve) => {
          server.close(() => resolve());
        }),
    ),
  );
});

describe("scripts/check-health.mjs", () => {
  it("passes for a healthy /api/health response", async () => {
    const url = await startServer(
      200,
      JSON.stringify({ status: "ok", service: "koko-traveling", version: "0.1.0" }),
    );
    const result = await runCheck(url);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("OK 200 service=koko-traveling version=0.1.0");
  });

  it("fails for non-200 responses and unhealthy payloads", async () => {
    const errorUrl = await startServer(503, JSON.stringify({ status: "ok" }));
    const errorResult = await runCheck(errorUrl);
    expect(errorResult.status).toBe(1);
    expect(errorResult.stderr).toContain("FAIL HTTP 503");

    const degradedUrl = await startServer(200, JSON.stringify({ status: "degraded" }));
    const degradedResult = await runCheck(degradedUrl);
    expect(degradedResult.status).toBe(1);
    expect(degradedResult.stderr).toContain("FAIL response status is not ok");
  });
});
