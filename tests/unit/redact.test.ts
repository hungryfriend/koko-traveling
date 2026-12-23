import { describe, expect, it } from "vitest";
import { redactString, redactValue } from "../../worker/lib/log";

describe("redactString", () => {
  it("removes JWTs, bearer values, API tokens and emails", () => {
    // Synthetic JWT-shaped value, assembled at runtime so no JWT literal is committed.
    const jwt = ["eyJhbGciOiJIUzI1NiJ9", "eyJzdWIiOiIxMjM0NTY3OCJ9", "c2lnbmF0dXJlLXZhbHVl"].join(
      ".",
    );
    const telegram = "123456789:AAH_fakeTokenValueForUnitTests_123456";
    const input = [
      jwt,
      "Bearer abc.def-123",
      "ghp_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "sb_secret_fakefakefakefakefake123456",
      telegram,
      "owner@example.com",
    ].join(" ");
    const output = redactString(input);
    for (const raw of [
      jwt,
      "abc.def-123",
      "ghp_aaaaaaaa",
      "sb_secret_fake",
      telegram,
      "owner@example.com",
    ]) {
      expect(output).not.toContain(raw);
    }
    expect(output).toContain("[redacted-jwt]");
    expect(output).toContain("Bearer [redacted]");
    expect(output).toContain("[redacted-email]");
  });

  it("leaves harmless text unchanged", () => {
    expect(redactString("GET /en/ completed")).toBe("GET /en/ completed");
  });
});

describe("redactValue", () => {
  it("redacts sensitive object keys at any depth", () => {
    const result = redactValue({
      path: "/api/health",
      headers: { authorization: "Bearer x", cookie: "sb=abc" },
      nested: { supabaseServiceRoleKey: "value", apiToken: "value", safe: "visible" },
    });
    const serialized = JSON.stringify(result);
    expect(serialized).toContain("/api/health");
    expect(serialized).toContain("visible");
    expect(serialized).not.toContain("Bearer x");
    expect(serialized).not.toContain("sb=abc");
    expect(serialized).not.toContain("value");
  });

  it("redacts Error messages and truncates deep structures", () => {
    const result = redactValue(new Error("failed with Bearer secret-token")) as {
      name: string;
      message: string;
    };
    expect(result.name).toBe("Error");
    expect(result.message).not.toContain("secret-token");

    let deep: Record<string, unknown> = { value: "bottom" };
    for (let index = 0; index < 10; index += 1) {
      deep = { next: deep };
    }
    expect(JSON.stringify(redactValue(deep))).toContain("[truncated]");
  });
});
