import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsCsvSuccess, reportsError } from "../result.js";

export const DownloadConversationSummarySchema = AccountIdSchema.extend({
  since: z.number().int(),
  until: z.number().int(),
  business_hours: z.boolean().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type DownloadConversationSummaryInput = z.infer<
  typeof DownloadConversationSummarySchema
>;

export async function downloadConversationSummary(params: DownloadConversationSummaryInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports/conversations_summary",
      {
        parseAs: "text",
        params: {
          path: { account_id: params.account_id },
          query: {
            since: params.since,
            until: params.until,
            ...(params.business_hours === undefined
              ? {}
              : { business_hours: params.business_hours }),
          },
        },
      }
    );
    if (error || data === undefined) {
      return reportsError(error ?? new Error("Chatwoot returned no CSV report."), response);
    }
    return reportsCsvSuccess(data);
  } catch (error) {
    return reportsError(error);
  }
}
