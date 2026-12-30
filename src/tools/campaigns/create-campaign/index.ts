import { z } from "zod";
import type { components } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { CampaignCreateFieldsSchema } from "../campaign-schemas.js";

export const CreateCampaignSchema = AccountIdSchema.extend({
  campaign: CampaignCreateFieldsSchema,
})
  .merge(ResponseFormatSchema)
  .strict();
export type CreateCampaignInput = z.infer<typeof CreateCampaignSchema>;

export async function createCampaign(params: CreateCampaignInput) {
  try {
    // openapi-typescript turns the allOf branch that only declares required keys
    // into Record<string, never>, making the official create payload impossible
    // to assign. The Zod schema above validates the documented campaign fields.
    const body = { campaign: params.campaign } as unknown as components["schemas"]["campaign_create_payload"];
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/campaigns",
      {
        params: { path: { account_id: params.account_id } },
        body,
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
        : `Campaign #${data.id ?? ""}${data.title ? ` "${data.title}"` : ""} created. A successful creation does not confirm delivery.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
