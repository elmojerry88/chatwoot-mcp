import { CHARACTER_LIMIT, ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

function redactTokenFields(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactTokenFields);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).flatMap(([key, child]) =>
        /token/i.test(key) ? [] : [[key, redactTokenFields(child)]]
      )
    );
  }
  return value;
}

export function accountUserResult(data: unknown, format: ResponseFormat, summary: string) {
  const safeData = redactTokenFields(data);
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

export function accountUserApiError(response: Response, error: unknown) {
  return {
    content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
  };
}

export function accountUserNoContentResult(format: ResponseFormat) {
  return accountUserResult({ success: true }, format, "Account user operation completed successfully.");
}
