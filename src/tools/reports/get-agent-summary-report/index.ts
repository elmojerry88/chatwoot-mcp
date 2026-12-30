import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetAgentSummaryReportSchema = AccountIdSchema.extend({
  since: z.string().optional(),
  until: z.string().optional(),
  business_hours: z.boolean().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetAgentSummaryReportInput = z.infer<typeof GetAgentSummaryReportSchema>;

export async function getAgentSummaryReport(params: GetAgentSummaryReportInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/summary_reports/agent",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
            ...(params.business_hours === undefined
              ? {}
              : { business_hours: params.business_hours }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no agent summary."), response);
    }
    return reportsSuccess("Agent summary report", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
