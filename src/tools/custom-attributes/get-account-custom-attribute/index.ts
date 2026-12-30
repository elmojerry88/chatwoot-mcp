import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { customAttributeError, customAttributeSuccess } from "../result.js";

export const ListCustomAttributesSchema = AccountIdSchema.extend({
  attribute_model: z
    .enum(["0", "1"])
    .describe("conversation_attribute (0) or contact_attribute (1)"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ListCustomAttributesInput = z.infer<typeof ListCustomAttributesSchema>;

export async function listCustomAttributes(params: ListCustomAttributesInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions",
      {
        params: {
          path: { account_id: params.account_id },
          query: { attribute_model: params.attribute_model },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return customAttributeError(
        error ?? new Error("Chatwoot returned no custom attribute data."),
        response
      );
    }
    return customAttributeSuccess(
      "Custom attributes",
      data,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return customAttributeError(error);
  }
}
