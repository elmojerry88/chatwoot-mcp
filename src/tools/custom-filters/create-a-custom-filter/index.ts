import type { components } from "../../../chatwoot-types.js";
import { getClient } from "../../../services/chatwoot-client.js";
import {
  customFilterException,
  customFilterFailure,
  customFilterSuccess,
} from "../helpers.js";
import { CreateCustomFilterSchema } from "../schemas.js";
import type { z } from "zod";

export { CreateCustomFilterSchema } from "../schemas.js";
export type CreateCustomFilterInput = z.infer<typeof CreateCustomFilterSchema>;

export async function createCustomFilter(params: CreateCustomFilterInput) {
  try {
    const { account_id, filter_type, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/custom_filters",
      {
        params: {
          path: { account_id },
          ...(filter_type === undefined ? {} : { query: { filter_type } }),
        },
        // The Swagger field is an open JSON object; openapi-typescript narrows it to
        // Record<string, never>, so keep the cast at this HTTP boundary only.
        body: body as unknown as components["schemas"]["custom_filter_create_update_payload"],
      }
    );
    if (error || !data) return customFilterFailure(error, response);
    return customFilterSuccess("Custom filter created", data, response_format);
  } catch (error) {
    return customFilterException(error);
  }
}
