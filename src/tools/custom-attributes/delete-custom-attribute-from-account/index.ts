import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { customAttributeError, customAttributeSuccess } from "../result.js";

export const DeleteCustomAttributeSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("The custom attribute ID"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type DeleteCustomAttributeInput = z.infer<typeof DeleteCustomAttributeSchema>;

export async function deleteCustomAttribute(params: DeleteCustomAttributeInput) {
  try {
    const { error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return customAttributeError(error, response);
    return customAttributeSuccess(
      "Custom attribute deleted",
      undefined,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return customAttributeError(error);
  }
}
