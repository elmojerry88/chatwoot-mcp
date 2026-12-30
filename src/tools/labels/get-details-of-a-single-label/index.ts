import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";

export const GetLabelSchema = AccountIdSchema.extend({
  id: z.number().positive().describe("The numeric ID of the label"),
})
  .merge(ResponseFormatSchema)
  .strict();
export type GetLabelInput = z.infer<typeof GetLabelSchema>;

export async function getLabel(params: GetLabelInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/labels/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(data, null, 2)
        : `# Label${data.title ? `: ${data.title}` : ` #${data.id ?? params.id}`}\n\n- **ID**: ${data.id ?? params.id}\n- **Color**: ${data.color ?? "Not set"}\n- **Shown on sidebar**: ${data.show_on_sidebar ?? "Not specified"}`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
