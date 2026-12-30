import { CHARACTER_LIMIT, ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { GetAccountAuditLogsSchema } from "../schemas.js";
import type { z } from "zod";

export { GetAccountAuditLogsSchema } from "../schemas.js";
export type GetAccountAuditLogsInput = z.infer<typeof GetAccountAuditLogsSchema>;

export async function getAccountAuditLogs(params: GetAccountAuditLogsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/audit_logs",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            page: params.page,
            ...(params.q === undefined ? {} : { q: params.q }),
            ...(params.types === undefined ? {} : { types: params.types }),
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
            sort: params.sort,
          },
        },
      }
    );

    if (error || !data) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ response, error }),
          },
        ],
      };
    }

    const serialized = JSON.stringify(data, null, 2);
    const fullText =
      params.response_format === ResponseFormat.JSON
        ? serialized
        : `# Account audit logs (page ${params.page})\n\n\`\`\`json\n${serialized}\n\`\`\``;
    const text =
      fullText.length > CHARACTER_LIMIT
        ? `${fullText.slice(0, CHARACTER_LIMIT)}\n\nResponse truncated at ${CHARACTER_LIMIT} characters.`
        : fullText;

    return {
      content: [{ type: "text" as const, text }],
      structuredContent: data,
    };
  } catch (error) {
    return {
      content: [{ type: "text" as const, text: handleApiError(error) }],
    };
  }
}
