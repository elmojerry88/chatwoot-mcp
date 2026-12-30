import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetInboxLabelMatrixSchema = AccountIdSchema.extend({
  since: z.string().optional(),
  until: z.string().optional(),
  inbox_ids: z.array(z.number().int()).optional(),
  label_ids: z.array(z.number().int()).optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetInboxLabelMatrixInput = z.infer<typeof GetInboxLabelMatrixSchema>;

export async function getInboxLabelMatrix(params: GetInboxLabelMatrixInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v2/accounts/{account_id}/reports/inbox_label_matrix",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
            ...(params.inbox_ids === undefined ? {} : { inbox_ids: params.inbox_ids }),
            ...(params.label_ids === undefined ? {} : { label_ids: params.label_ids }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no inbox-label matrix."), response);
    }
    return reportsSuccess("Inbox-label matrix", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
