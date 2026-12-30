import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { reportsError, reportsSuccess } from "../result.js";

export const GetAccountReportingEventsSchema = AccountIdSchema.extend({
  page: z.number().int().min(1).default(1),
  since: z.string().optional(),
  until: z.string().optional(),
  inbox_id: z.number().optional(),
  user_id: z.number().optional(),
  name: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetAccountReportingEventsInput = z.infer<typeof GetAccountReportingEventsSchema>;

export async function getAccountReportingEvents(params: GetAccountReportingEventsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/reporting_events",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            page: params.page ?? 1,
            ...(params.since === undefined ? {} : { since: params.since }),
            ...(params.until === undefined ? {} : { until: params.until }),
            ...(params.inbox_id === undefined ? {} : { inbox_id: params.inbox_id }),
            ...(params.user_id === undefined ? {} : { user_id: params.user_id }),
            ...(params.name === undefined ? {} : { name: params.name }),
          },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return reportsError(error ?? new Error("Chatwoot returned no reporting events."), response);
    }
    return reportsSuccess("Account reporting events", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return reportsError(error);
  }
}
