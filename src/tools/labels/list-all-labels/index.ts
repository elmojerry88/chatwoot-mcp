import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";

export const ListLabelsSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type ListLabelsInput = z.infer<typeof ListLabelsSchema>;

export async function listLabels(params: ListLabelsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/labels",
      { params: { path: { account_id: params.account_id } } }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = { labels: data.payload ?? [] };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : [
            `# Labels in Account #${params.account_id}`,
            "",
            ...(output.labels.length === 0
              ? ["No labels found."]
              : output.labels.map((label) => `- **${label.title ?? `Label #${label.id}`}** (${label.color ?? "no color"})`)),
          ].join("\n");

    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
