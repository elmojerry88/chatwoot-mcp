import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetOutgoingMessagesCountSchema = AccountIdSchema.extend({
  since: z.string().optional(),
  until: z.string().optional(),
  group_by: z.enum(["agent", "team", "inbox", "label"]),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetOutgoingMessagesCountInput = z.infer<typeof GetOutgoingMessagesCountSchema>;

export async function getOutgoingMessagesCount(params: GetOutgoingMessagesCountInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports/outgoing_messages_count",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            group_by: params.group_by,
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no outgoing-message report."), response);
    }
    return reportsSuccess("Outgoing messages count", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
