import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetChannelSummaryReportSchema = AccountIdSchema.extend({
  since: z.string().optional(),
  until: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetChannelSummaryReportInput = z.infer<typeof GetChannelSummaryReportSchema>;

export async function getChannelSummaryReport(params: GetChannelSummaryReportInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/summary_reports/channel",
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
      return reportsError(error ?? new Error("Chatwoot returned no channel summary."), response);
    }
    return reportsSuccess("Channel summary report", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
