import { ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

export type PlatformAccountToolResult = {
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
};

function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactSensitive);
  if (value === null || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      key,
      /token|secret|password|authorization|credential/i.test(key)
        ? "[REDACTED]"
        : redactSensitive(child),
    ])
  );
}

export function platformAccountSuccess(
  title: string,
  data: unknown,
  responseFormat: ResponseFormat
): PlatformAccountToolResult {
  const sanitized = redactSensitive(data);
  const structuredContent: Record<string, unknown> =
    sanitized === undefined
      ? { success: true }
      : Array.isArray(sanitized)
        ? { data: sanitized }
        : sanitized !== null && typeof sanitized === "object"
          ? (sanitized as Record<string, unknown>)
          : { data: sanitized };

  const text =
    responseFormat === ResponseFormat.MARKDOWN
      ? `## ${title}\n\n\`\`\`json\n${JSON.stringify(structuredContent, null, 2)}\n\`\`\``
      : JSON.stringify(structuredContent, null, 2);

  return {
    content: [{ type: "text", text }],
    structuredContent,
  };
}

export function platformAccountError(
  error: unknown,
  response?: Response
): PlatformAccountToolResult {
  return {
    content: [
      {
        type: "text",
        text: response ? handleApiError({ error, response }) : handleApiError(error),
      },
    ],
  };
}
