import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";

export const ListCampaignsSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type ListCampaignsInput = z.infer<typeof ListCampaignsSchema>;

export async function listCampaigns(params: ListCampaignsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/campaigns",
      { params: { path: { account_id: params.account_id } } }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = { campaigns: data };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : [
            `# Campaigns in Account #${params.account_id} (${data.length})`,
            "",
            ...(data.length === 0
              ? ["No campaigns found."]
              : data.map(
                  (campaign) =>
                    `- **${campaign.title ?? `Campaign #${campaign.id}`}** — ${campaign.campaign_status ?? "unknown status"}`
                )),
          ].join("\n");

    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
