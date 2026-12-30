import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { customAttributeError, customAttributeSuccess } from "../result.js";

export const CreateCustomAttributeSchema = AccountIdSchema.extend({
  attribute_display_name: z.string().optional(),
  attribute_display_type: z.number().int().optional(),
  attribute_description: z.string().optional(),
  attribute_key: z.string().optional(),
  attribute_values: z.array(z.string()).optional(),
  attribute_model: z.number().int().optional(),
  regex_pattern: z.string().optional(),
  regex_cue: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type CreateCustomAttributeInput = z.infer<typeof CreateCustomAttributeSchema>;

export async function createCustomAttribute(params: CreateCustomAttributeInput) {
  try {
    const {
      account_id,
      response_format,
      ...body
    } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions",
      {
        params: { path: { account_id } },
        body,
      }
    );
    if (error || data === undefined || data === null) {
      return customAttributeError(
        error ?? new Error("Chatwoot returned no custom attribute data."),
        response
      );
    }
    return customAttributeSuccess(
      "Custom attribute created",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return customAttributeError(error);
  }
}
