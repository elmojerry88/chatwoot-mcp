import { CHARACTER_LIMIT, ResponseFormat } from "../../constants.js";
import { handleApiError } from "../../services/error-handler.js";

export function customFilterSuccess<T>(title: string, data: T, format: ResponseFormat) {
  const json = JSON.stringify(data, null, 2);
  const fullText =
    format === ResponseFormat.JSON
      ? json
      : `# ${title}\n\n\`\`\`json\n${json}\n\`\`\``;
  const text =
    fullText.length > CHARACTER_LIMIT
      ? `${fullText.slice(0, CHARACTER_LIMIT)}\n\nResponse truncated at ${CHARACTER_LIMIT} characters.`
      : fullText;

  return {
    content: [{ type: "text" as const, text }],
    structuredContent: data,
  };
}

export function customFilterFailure(error: unknown, response?: Response) {
  return {
    content: [
      {
        type: "text" as const,
        text: handleApiError({ error, response }),
      },
    ],
  };
}

export function customFilterException(error: unknown) {
  return {
    content: [{ type: "text" as const, text: handleApiError(error) }],
  };
}
