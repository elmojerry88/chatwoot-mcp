import { ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

export type ClientConversationToolResult = {
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
};

export function clientConversationSuccess(
  title: string,
  data: unknown,
  responseFormat: ResponseFormat
): ClientConversationToolResult {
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

export function clientConversationError(
  error: unknown,
  response?: Response
): ClientConversationToolResult {
  return {
    content: [
      {
        type: "text",
        text: response ? handleApiError({ error, response }) : handleApiError(error),
      },
    ],
  };
}
