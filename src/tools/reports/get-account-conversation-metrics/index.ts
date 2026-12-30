import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetAccountConversationMetricsSchema = AccountIdSchema.extend({
  type: z.literal("account"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetAccountConversationMetricsInput = z.infer<
  typeof GetAccountConversationMetricsSchema
>;

export async function getAccountConversationMetrics(
  params: GetAccountConversationMetricsInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports/conversations",
      {
        params: {
          path: { account_id: params.account_id },
          query: { type: params.type },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no conversation metrics."), response);
    }
    return reportsSuccess("Account conversation metrics", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
