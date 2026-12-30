import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { CampaignFieldsSchema } from "../campaign-schemas.js";

export const UpdateCampaignSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("Account-scoped campaign ID returned by the campaign API"),
  campaign: CampaignFieldsSchema,
})
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateCampaignInput = z.infer<typeof UpdateCampaignSchema>;

export async function updateCampaign(params: UpdateCampaignInput) {
  try {
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/campaigns/{id}",
      {
        params: { path: { account_id: params.account_id, id: params.id } },
        body: { campaign: params.campaign },
      }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(data, null, 2)
        : `Campaign #${data.id ?? params.id} updated successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
