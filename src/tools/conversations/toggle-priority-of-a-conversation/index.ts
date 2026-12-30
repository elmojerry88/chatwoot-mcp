import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const ToggleConversationPrioritySchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
  priority: z.enum(["urgent", "high", "medium", "low"]).nullable().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ToggleConversationPriorityInput = z.infer<
  typeof ToggleConversationPrioritySchema
>;

export async function toggleConversationPriority(
  params: ToggleConversationPriorityInput
) {
  try {
    const { account_id, conversation_id, priority, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_priority",
      {
        params: { path: { account_id, conversation_id } },
        body: { priority },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation priority updated", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
