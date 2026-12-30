import { ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

type TextBlock = { type: "text"; text: string };

export type ConversationToolResult = {
  content: TextBlock[];
  structuredContent?: Record<string, unknown>;
};

export function conversationSuccess(
  title: string,
  data: unknown,
  responseFormat: ResponseFormat
): ConversationToolResult {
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

export function conversationError(
  error: unknown,
  response?: Response
): ConversationToolResult {
  return {
    content: [
      {
        type: "text",
        text: handleApiError({ error, response }),
      },
    ],
  };
}
