import { describe, expect, it } from "vitest";
import { CHARACTER_LIMIT } from "../../src/constants.js";
import { withMcpErrorFlag } from "../../src/tools/with-mcp-error-flag.js";
import {
  registerSensitiveValue,
  sanitizeSensitiveData,
} from "../../src/services/output-safety.js";

describe("central output safety policy", () => {
  it("redacts sensitive object keys across punctuation and nesting", () => {
    const result = sanitizeSensitiveData({
      access_token: "synthetic-access",
      "client-secret": "synthetic-client-secret",
      nested: [{ Authorization: "Bearer synthetic-bearer", visible: "safe" }],
      public_id: "42",
    });

    expect(result).toEqual({
      access_token: "[REDACTED]",
      "client-secret": "[REDACTED]",
      nested: [{ Authorization: "[REDACTED]", visible: "safe" }],
      public_id: "42",
    });
  });

  it("redacts sensitive values in URLs, fragments, labels, bearer strings, and registered text", () => {
    registerSensitiveValue("synthetic/arbitrary secret");
    const inputs = [
      "https://example.test/sso?access_token=synthetic-query-secret&next=home#refresh_token=synthetic-fragment-secret",
      "https://example.test/download/secret/synthetic-path-secret",
      "authorization: Bearer synthetic-bearer-secret",
      "https://synthetic-user:synthetic-password@example.test/sso?client_secret=synthetic-url-secret#api_key=synthetic-fragment-key",
      "authorization: Basic c3ludGhldGljOmFwcA==",
      "jwt eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI2In0.c2lnbmF0dXJl",
      "opaque value synthetic/arbitrary secret embedded in a normal string",
      "opaque encoded synthetic%2Farbitrary%20secret",
    ];
    const sanitized = inputs.map((value) => sanitizeSensitiveData(value));
    const combined = JSON.stringify(sanitized);

    for (const secret of [
      "synthetic-query-secret",
      "synthetic-fragment-secret",
      "synthetic-path-secret",
      "synthetic-bearer-secret",
      "synthetic-user",
      "synthetic-password",
      "synthetic-url-secret",
      "synthetic-fragment-key",
      "c3ludGhldGljOmFwcA==",
      "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI2In0.c2lnbmF0dXJl",
      "synthetic/arbitrary secret",
      "synthetic%2Farbitrary%20secret",
    ]) {
      expect(combined).not.toContain(secret);
    }
    expect(String(sanitized[0])).toContain("next=home");
  });

  it("bounds text and structuredContent together with explicit truncation metadata", async () => {
    const payload = { records: Array.from({ length: 30 }, (_, id) => ({ id, value: "y".repeat(1200) })) };
    expect(() => JSON.parse(String(sanitizeSensitiveData(JSON.stringify(payload, null, 2))))).not.toThrow();
    const result = await withMcpErrorFlag(async () => ({
      content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    }))();

    expect(result.content?.[0]?.text?.length).toBeLessThanOrEqual(CHARACTER_LIMIT);
    expect(JSON.stringify(result.structuredContent).length).toBeLessThanOrEqual(CHARACTER_LIMIT);
    expect(JSON.parse(result.content?.[0]?.text ?? "{}")).toEqual(result.structuredContent);
    expect(JSON.stringify(result.structuredContent)).toContain("character_limit");
    expect(JSON.stringify(result.structuredContent)).toContain("recommended_action");
  });

  it("keeps machine-readable JSON valid when pretty-print whitespace alone exceeds the text limit", async () => {
    const payload = { records: Array.from({ length: 800 }, (_, id) => ({ id, label: "x" })) };
    const compact = JSON.stringify(payload);
    const pretty = JSON.stringify(payload, null, 2);
    expect(compact.length).toBeLessThanOrEqual(CHARACTER_LIMIT);
    expect(pretty.length).toBeGreaterThan(CHARACTER_LIMIT);

    const result = await withMcpErrorFlag(async () => ({
      content: [{ type: "text" as const, text: pretty }],
      structuredContent: payload,
    }))();

    const rendered = result.content?.[0]?.text ?? "";
    expect(rendered.length).toBeLessThanOrEqual(CHARACTER_LIMIT);
    expect(() => JSON.parse(rendered)).not.toThrow();
    expect(JSON.parse(rendered)).toEqual(result.structuredContent);
  });

  it("adds a visible truncation marker when text alone exceeds the response limit", async () => {
    const result = await withMcpErrorFlag(async () => ({
      content: [{ type: "text" as const, text: "x".repeat(CHARACTER_LIMIT + 1000) }],
    }))();

    expect(result.content?.[0]?.text?.length).toBeLessThanOrEqual(CHARACTER_LIMIT);
    expect(result.content?.[0]?.text).toContain("Response truncated to the configured character limit");
  });

  it("sanitizes structured and textual MCP errors before returning them", async () => {
    const result = await withMcpErrorFlag(async () => ({
      content: [{ type: "text" as const, text: "Error: failed for https://example.test/path?token=synthetic-token-secret" }],
      structuredContent: { api_access_token: "synthetic-token-secret", message: "token=synthetic-token-secret" },
    }))();

    expect(result.isError).toBe(true);
    expect(JSON.stringify(result)).not.toContain("synthetic-token-secret");
  });
});
