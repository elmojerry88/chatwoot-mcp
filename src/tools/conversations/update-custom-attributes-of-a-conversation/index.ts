import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const UpdateConversationCustomAttributesSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
  custom_attributes: z.record(z.string(), z.unknown()),
  merge: z.boolean().default(false),
})
  .merge(ResponseFormatSchema)
  .strict();

export type UpdateConversationCustomAttributesInput = z.infer<
  typeof UpdateConversationCustomAttributesSchema
>;

export async function updateConversationCustomAttributes(
  params: UpdateConversationCustomAttributesInput
) {
  try {
    const { account_id, conversation_id, custom_attributes, merge, response_format } = params;
    // Swagger describes this as an arbitrary object but generates Record<string, never>.
    const body = { custom_attributes, merge } as unknown as paths["/api/v1/accounts/{account_id}/conversations/{conversation_id}/custom_attributes"]["post"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/custom_attributes",
      {
        params: { path: { account_id, conversation_id } },
        body,
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation custom attributes updated", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
