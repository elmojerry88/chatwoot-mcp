import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const AddConversationLabelsSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
  labels: z.array(z.string()),
})
  .merge(ResponseFormatSchema)
  .strict();

export type AddConversationLabelsInput = z.infer<typeof AddConversationLabelsSchema>;

export async function addConversationLabels(params: AddConversationLabelsInput) {
  try {
    const { account_id, conversation_id, labels, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/labels",
      {
        params: { path: { account_id, conversation_id } },
        body: { labels },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation labels added", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
