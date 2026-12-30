import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const ToggleConversationStatusSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
  status: z.enum(["open", "resolved", "pending", "snoozed"]),
  snoozed_until: z.number().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ToggleConversationStatusInput = z.infer<
  typeof ToggleConversationStatusSchema
>;

export async function toggleConversationStatus(
  params: ToggleConversationStatusInput
) {
  try {
    const { account_id, conversation_id, status, snoozed_until, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_status",
      {
        params: { path: { account_id, conversation_id } },
        body: { status, snoozed_until },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation status updated", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
