import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const UpdateConversationLastSeenSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type UpdateConversationLastSeenInput = z.infer<
  typeof UpdateConversationLastSeenSchema
>;

export async function updateConversationLastSeen(
  params: UpdateConversationLastSeenInput
) {
  try {
    const { account_id, conversation_id, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/update_last_seen",
      { params: { path: { account_id, conversation_id } } }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation last seen updated", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
