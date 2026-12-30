import { getClient } from "../../../services/chatwoot-client.js";
import {
  customFilterException,
  customFilterFailure,
  customFilterSuccess,
} from "../helpers.js";
import { DeleteCustomFilterSchema } from "../schemas.js";
import type { z } from "zod";

export { DeleteCustomFilterSchema } from "../schemas.js";
export type DeleteCustomFilterInput = z.infer<typeof DeleteCustomFilterSchema>;

export async function deleteCustomFilter(params: DeleteCustomFilterInput) {
  try {
    const { data, error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}",
      {
        params: {
          path: {
            account_id: params.account_id,
            custom_filter_id: params.custom_filter_id,
          },
        },
      }
    );
    if (error) return customFilterFailure(error, response);
    if (response.status === 200 && data === undefined) {
      return customFilterSuccess(
        "Custom filter deleted",
        { custom_filter_id: params.custom_filter_id, deleted: true },
        params.response_format
      );
    }
    if (!data) return customFilterFailure(error, response);
    return customFilterSuccess("Custom filter deleted", data, params.response_format);
  } catch (error) {
    return customFilterException(error);
  }
}
