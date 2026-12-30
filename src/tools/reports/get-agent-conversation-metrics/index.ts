import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetAgentConversationMetricsSchema = AccountIdSchema.extend({
  type: z.literal("agent"),
  user_id: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetAgentConversationMetricsInput = z.infer<
  typeof GetAgentConversationMetricsSchema
>;

export async function getAgentConversationMetrics(
  params: GetAgentConversationMetricsInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports/conversations/",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            type: params.type,
            ...(params.user_id === undefined ? {} : { user_id: params.user_id }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no agent conversation metrics."), response);
    }
    return reportsSuccess("Agent conversation metrics", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
