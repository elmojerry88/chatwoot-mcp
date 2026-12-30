import { ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

export type ReportsToolResult = {
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
};

export function reportsSuccess(
  title: string,
  data: unknown,
  responseFormat: ResponseFormat
): ReportsToolResult {
  const structuredContent: Record<string, unknown> =
    data === undefined
      ? { success: true }
      : Array.isArray(data)
        ? { data }
        : data !== null && typeof data === "object"
          ? (data as Record<string, unknown>)
          : { data };

  const serialized = JSON.stringify(structuredContent, null, 2);
  return {
    content: [
      {
        type: "text",
        text:
          responseFormat === ResponseFormat.MARKDOWN
            ? `## ${title}\n\n\`\`\`json\n${serialized}\n\`\`\``
            : serialized,
      },
    ],
    structuredContent,
  };
}

export function reportsCsvSuccess(csv: string): ReportsToolResult {
  return {
    content: [{ type: "text", text: csv }],
    structuredContent: { csv },
  };
}

export function reportsError(error: unknown, response?: Response): ReportsToolResult {
  return {
    content: [
      {
        type: "text",
        text: response ? handleApiError({ error, response }) : handleApiError(error),
      },
    ],
  };
}
