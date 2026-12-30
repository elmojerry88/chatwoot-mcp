import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";

export const GetAccountCannedResponseSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type GetAccountCannedResponseInput = z.infer<typeof GetAccountCannedResponseSchema>;

export async function getAccountCannedResponse(params: GetAccountCannedResponseInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/canned_responses",
      { params: { path: { account_id: params.account_id } } }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = { canned_responses: data };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : [
            `# Canned Responses (${data.length})`,
            "",
            ...(data.length === 0
              ? ["No canned responses found."]
              : data.flatMap((item) => [
                  `## /${item.short_code}`,
                  `- **Visibility**: ${item.visibility}`,
                  `- **Content**: ${item.content}`,
                  `- **Files**: ${item.files.length}`,
                  "",
                ])),
          ].join("\n");

    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
