import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const ListAllConversationStatisticsSummarySchema = AccountIdSchema.extend({
  type: z.enum(["account", "agent", "inbox", "label", "team"]),
  id: z.string().optional(),
  since: z.string().optional(),
  until: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ListAllConversationStatisticsSummaryInput = z.infer<
  typeof ListAllConversationStatisticsSummarySchema
>;

export async function listAllConversationStatisticsSummary(
  params: ListAllConversationStatisticsSummaryInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports/summary",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            type: params.type,
            ...(params.id === undefined ? {} : { id: params.id }),
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no report summary."), response);
    }
    return reportsSuccess("Conversation statistics summary", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
