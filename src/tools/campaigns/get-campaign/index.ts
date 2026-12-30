import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";

export const GetCampaignSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("Account-scoped campaign ID returned by the campaign API"),
})
  .merge(ResponseFormatSchema)
  .strict();
export type GetCampaignInput = z.infer<typeof GetCampaignSchema>;

export async function getCampaign(params: GetCampaignInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/campaigns/{id}",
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
        : `# ${data.title ?? `Campaign #${data.id}`}\n\n- **Status**: ${data.campaign_status ?? "unknown"}\n- **Type**: ${data.campaign_type ?? "unknown"}\n- **Enabled**: ${data.enabled ?? "not specified"}\n- **Message**: ${data.message ?? "Not set"}`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
