import { ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

export type CustomAttributeToolResult = {
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
};

export function customAttributeSuccess(
  title: string,
  data: unknown,
  responseFormat: ResponseFormat
): CustomAttributeToolResult {
  const structuredContent: Record<string, unknown> =
    data === undefined
      ? { success: true }
      : Array.isArray(data)
        ? { data }
        : data !== null && typeof data === "object"
          ? (data as Record<string, unknown>)
          : { data };

  const text =
    responseFormat === ResponseFormat.MARKDOWN
      ? `## ${title}\n\n\`\`\`json\n${JSON.stringify(structuredContent, null, 2)}\n\`\`\``
      : JSON.stringify(structuredContent, null, 2);

  return {
    content: [{ type: "text", text }],
    structuredContent,
  };
}

export function customAttributeError(
  error: unknown,
  response?: Response
): CustomAttributeToolResult {
  return {
    content: [
      {
        type: "text",
        text: response ? handleApiError({ error, response }) : handleApiError(error),
      },
    ],
  };
}
