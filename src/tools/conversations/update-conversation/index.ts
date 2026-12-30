import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const UpdateConversationSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
  priority: z.enum(["urgent", "high", "medium", "low"]).nullable().optional(),
  sla_policy_id: z.number().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type UpdateConversationInput = z.infer<typeof UpdateConversationSchema>;

export async function updateConversation(params: UpdateConversationInput) {
  try {
    const { account_id, conversation_id, priority, sla_policy_id, response_format } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}",
      {
        params: { path: { account_id, conversation_id } },
        body: { priority, sla_policy_id },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation updated", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
