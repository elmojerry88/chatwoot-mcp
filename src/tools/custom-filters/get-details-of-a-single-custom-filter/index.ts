import { getClient } from "../../../services/chatwoot-client.js";
import {
  customFilterException,
  customFilterFailure,
  customFilterSuccess,
} from "../helpers.js";
import { GetCustomFilterDetailsSchema } from "../schemas.js";
import type { z } from "zod";

export { GetCustomFilterDetailsSchema } from "../schemas.js";
export type GetCustomFilterDetailsInput = z.infer<
  typeof GetCustomFilterDetailsSchema
>;

export async function getCustomFilterDetails(params: GetCustomFilterDetailsInput) {
  try {
    const { data, error, response } = await getClient().GET(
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
    if (error || !data) return customFilterFailure(error, response);
    return customFilterSuccess(
      `Custom filter #${params.custom_filter_id}`,
      data,
      params.response_format
    );
  } catch (error) {
    return customFilterException(error);
  }
}
