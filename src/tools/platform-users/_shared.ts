import { CHARACTER_LIMIT, ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

const sensitiveKeyPattern = /(token|hmac|hash|secret|password|signature)/i;

function sanitizeString(value: string): string {
  try {
    const url = new URL(value);
    for (const key of url.searchParams.keys()) {
      if (sensitiveKeyPattern.test(key)) url.searchParams.set(key, "[REDACTED]");
    }
    return url.toString();
  } catch {
    return value;
  }
}

function sanitizePlatformUserData(value: unknown): unknown {
  if (typeof value === "string") return sanitizeString(value);
  if (Array.isArray(value)) return value.map(sanitizePlatformUserData);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).flatMap(([key, child]) =>
        sensitiveKeyPattern.test(key) ? [] : [[key, sanitizePlatformUserData(child)]]
      )
    );
  }
  return value;
}

export function platformUserResult(data: unknown, format: ResponseFormat, summary: string) {
  const safeData = sanitizePlatformUserData(data);
  const structuredContent: Record<string, unknown> =
    safeData !== null && typeof safeData === "object" && !Array.isArray(safeData)
      ? (safeData as Record<string, unknown>)
      : Array.isArray(safeData)
        ? { items: safeData }
        : { data: safeData };
  const json = JSON.stringify(structuredContent, null, 2);
  const text =
    format === ResponseFormat.MARKDOWN
      ? `${summary}\n\n\`\`\`json\n${json}\n\`\`\``
      : json;
  const boundedText =
    text.length > CHARACTER_LIMIT
      ? `${text.slice(0, CHARACTER_LIMIT)}\n\n[Response truncated; structuredContent contains the full result.]`
      : text;

  return {
    content: [{ type: "text" as const, text: boundedText }],
    structuredContent,
  };
}

export function platformUserApiError(response: Response, error: unknown) {
  return {
    content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
  };
}

export function platformUserNoContentResult(format: ResponseFormat) {
  return platformUserResult({ success: true }, format, "Platform user deleted successfully.");
}
