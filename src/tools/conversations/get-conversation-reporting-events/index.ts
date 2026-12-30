import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

export const GetConversationReportingEventsSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetConversationReportingEventsInput = z.infer<
  typeof GetConversationReportingEventsSchema
>;

export async function getConversationReportingEvents(
  params: GetConversationReportingEventsInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/reporting_events",
      {
        params: {
          path: {
            account_id: params.account_id,
            conversation_id: params.conversation_id,
          },
        },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation reporting events", data, params.response_format);
  } catch (error) {
    return conversationError(error);
  }
}
