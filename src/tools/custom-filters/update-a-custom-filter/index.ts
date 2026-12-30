import type { components } from "../../../chatwoot-types.js";
import { getClient } from "../../../services/chatwoot-client.js";
import {
  customFilterException,
  customFilterFailure,
  customFilterSuccess,
} from "../helpers.js";
import { UpdateCustomFilterSchema } from "../schemas.js";
import type { z } from "zod";

export { UpdateCustomFilterSchema } from "../schemas.js";
export type UpdateCustomFilterInput = z.infer<typeof UpdateCustomFilterSchema>;

export async function updateCustomFilter(params: UpdateCustomFilterInput) {
  try {
    const { account_id, custom_filter_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}",
      {
        params: { path: { account_id, custom_filter_id } },
        // See createCustomFilter: this API accepts arbitrary nested query JSON.
        body: body as unknown as components["schemas"]["custom_filter_create_update_payload"],
      }
    );
    if (error || !data) return customFilterFailure(error, response);
    return customFilterSuccess(
      `Custom filter #${custom_filter_id} updated`,
      data,
      response_format
    );
  } catch (error) {
    return customFilterException(error);
  }
}
