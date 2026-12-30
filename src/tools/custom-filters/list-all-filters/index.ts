import { getClient } from "../../../services/chatwoot-client.js";
import {
  customFilterException,
  customFilterFailure,
  customFilterSuccess,
} from "../helpers.js";
import { ListAllFiltersSchema } from "../schemas.js";
import type { z } from "zod";

export { ListAllFiltersSchema } from "../schemas.js";
export type ListAllFiltersInput = z.infer<typeof ListAllFiltersSchema>;

export async function listAllFilters(params: ListAllFiltersInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/custom_filters",
      {
        params: {
          path: { account_id: params.account_id },
          ...(params.filter_type === undefined
            ? {}
            : { query: { filter_type: params.filter_type } }),
        },
      }
    );
    if (error || !data) return customFilterFailure(error, response);
    return customFilterSuccess("Custom filters", data, params.response_format);
  } catch (error) {
    return customFilterException(error);
  }
}
