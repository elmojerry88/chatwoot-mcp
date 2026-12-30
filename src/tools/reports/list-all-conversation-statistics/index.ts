import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const ListAllConversationStatisticsSchema = AccountIdSchema.extend({
  metric: z.enum([
    "conversations_count",
    "incoming_messages_count",
    "outgoing_messages_count",
    "avg_first_response_time",
    "avg_resolution_time",
    "resolutions_count",
  ]),
  type: z.enum(["account", "agent", "inbox", "label", "team"]),
  id: z.string().optional(),
  since: z.string().optional(),
  until: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ListAllConversationStatisticsInput = z.infer<
  typeof ListAllConversationStatisticsSchema
>;

export async function listAllConversationStatistics(
  params: ListAllConversationStatisticsInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            metric: params.metric,
            type: params.type,
            ...(params.id === undefined ? {} : { id: params.id }),
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no report data."), response);
    }
    return reportsSuccess("Conversation statistics", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
