import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const DestroyConversationCustomAttributesSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
  custom_attributes: z.array(z.string()).min(1),
})
  .merge(ResponseFormatSchema)
  .strict();

export type DestroyConversationCustomAttributesInput = z.infer<
  typeof DestroyConversationCustomAttributesSchema
>;

export async function destroyConversationCustomAttributes(
  params: DestroyConversationCustomAttributesInput
) {
  try {
    const { account_id, conversation_id, custom_attributes, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/destroy_custom_attributes",
      {
        params: { path: { account_id, conversation_id } },
        body: { custom_attributes },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation custom attributes removed", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
