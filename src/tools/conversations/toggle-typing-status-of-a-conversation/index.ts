import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const ToggleConversationTypingStatusSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
  typing_status: z.enum(["on", "off"]),
  is_private: z.boolean().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ToggleConversationTypingStatusInput = z.infer<
  typeof ToggleConversationTypingStatusSchema
>;

export async function toggleConversationTypingStatus(
  params: ToggleConversationTypingStatusInput
) {
  try {
    const { account_id, conversation_id, typing_status, is_private, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_typing_status",
      {
        params: { path: { account_id, conversation_id } },
        body: { typing_status, is_private },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation typing status updated", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
