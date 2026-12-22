/**
 * Safe Worker logging: every logged value passes through redaction so tokens,
 * keys, cookies, session values and email addresses never reach Worker logs.
 * Only the request path is logged; query strings, headers and raw IP addresses
 * are never logged.
 */
const SENSITIVE_KEY_PATTERN =
  /(auth|cookie|token|secret|password|passwd|api[-_]?key|role[-_]?key|private[-_]?key|credential|session|email)/i;

const STRING_REDACTIONS: ReadonlyArray<readonly [RegExp, string]> = [
  [/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, "[redacted-jwt]"],
  [/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]"],
  [/\b(?:sb_(?:secret|publishable)_[A-Za-z0-9_-]+|sbp_[A-Za-z0-9_-]+)\b/gi, "[redacted-key]"],
  [/\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g, "[redacted-token]"],
  [/\b[0-9]{8,10}:[A-Za-z0-9_-]{30,}\b/g, "[redacted-token]"],
  [/\bAKIA[0-9A-Z]{16}\b/g, "[redacted-key]"],
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[redacted-email]"],
];

const MAX_DEPTH = 5;

export function redactString(value: string): string {
  let output = value;
  for (const [pattern, replacement] of STRING_REDACTIONS) {
    output = output.replace(pattern, replacement);
  }
  return output;
}

export function redactValue(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH) {
    return "[truncated]";
  }
  if (typeof value === "string") {
    return redactString(value);
  }
  if (value === null || typeof value !== "object") {
    return typeof value === "bigint" ? value.toString() : value;
  }
  if (value instanceof Error) {
    return { name: value.name, message: redactString(value.message) };
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1));
  }
  const output: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    output[key] = SENSITIVE_KEY_PATTERN.test(key) ? "[redacted]" : redactValue(entry, depth + 1);
  }
  return output;
}

function redactRecord(fields: Record<string, unknown>): Record<string, unknown> {
  return redactValue(fields) as Record<string, unknown>;
}

export function logEvent(event: string, fields: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ level: "info", event, ...redactRecord(fields) }));
}

export function logError(
  event: string,
  error: unknown,
  fields: Record<string, unknown> = {},
): void {
  console.error(
    JSON.stringify({ level: "error", event, error: redactValue(error), ...redactRecord(fields) }),
  );
}
