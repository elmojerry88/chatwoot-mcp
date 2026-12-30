import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";

export const DeleteCampaignSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("Account-scoped campaign ID returned by the campaign API"),
})
  .merge(ResponseFormatSchema)
  .strict();
export type DeleteCampaignInput = z.infer<typeof DeleteCampaignSchema>;

export async function deleteCampaign(params: DeleteCampaignInput) {
  try {
    const { error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/campaigns/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );

    // The official API declares success without a response body.
    if (error || !response.ok) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = { id: params.id, status: response.status };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : `Campaign #${params.id} deleted successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
