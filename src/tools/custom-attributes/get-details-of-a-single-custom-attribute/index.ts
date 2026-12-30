import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { customAttributeError, customAttributeSuccess } from "../result.js";

export const GetCustomAttributeSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("The custom attribute ID"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetCustomAttributeInput = z.infer<typeof GetCustomAttributeSchema>;

export async function getCustomAttribute(params: GetCustomAttributeInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error || data === undefined || data === null) {
      return customAttributeError(
        error ?? new Error("Chatwoot returned no custom attribute data."),
        response
      );
    }
    return customAttributeSuccess(
      "Custom attribute details",
      data,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return customAttributeError(error);
  }
}
