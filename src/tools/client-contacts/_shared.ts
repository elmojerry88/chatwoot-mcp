import { CHARACTER_LIMIT, ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

export function clientContactResult(data: unknown, format: ResponseFormat, summary: string) {
  const structuredContent: Record<string, unknown> =
    data !== null && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : Array.isArray(data)
        ? { items: data }
        : { data };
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

export function clientContactApiError(response: Response, error: unknown) {
  return {
    content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
  };
}
