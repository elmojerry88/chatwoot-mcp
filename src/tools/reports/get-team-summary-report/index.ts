import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetTeamSummaryReportSchema = AccountIdSchema.extend({
  since: z.string().optional(),
  until: z.string().optional(),
  business_hours: z.boolean().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetTeamSummaryReportInput = z.infer<typeof GetTeamSummaryReportSchema>;

export async function getTeamSummaryReport(params: GetTeamSummaryReportInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/summary_reports/team",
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
      return reportsError(error ?? new Error("Chatwoot returned no team summary."), response);
    }
    return reportsSuccess("Team summary report", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
