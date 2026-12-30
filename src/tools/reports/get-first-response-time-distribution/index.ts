import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetFirstResponseTimeDistributionSchema = AccountIdSchema.extend({
  since: z.string().optional(),
  until: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetFirstResponseTimeDistributionInput = z.infer<
  typeof GetFirstResponseTimeDistributionSchema
>;

export async function getFirstResponseTimeDistribution(
  params: GetFirstResponseTimeDistributionInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports/first_response_time_distribution",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no response-time distribution."), response);
    }
    return reportsSuccess("First response time distribution", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
