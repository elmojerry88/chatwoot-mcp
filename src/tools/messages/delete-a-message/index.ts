/**
 * Delete a message and its attachments from a conversation.
 */

import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";

export const DeleteMessageSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive().describe("The numeric ID of the conversation"),
  message_id: z.number().int().positive().describe("The numeric ID of the message"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type DeleteMessageInput = z.infer<typeof DeleteMessageSchema>;

export async function deleteMessage(params: DeleteMessageInput) {
  try {
    const { error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}",
      {
        params: {
          path: {
            account_id: params.account_id,
            conversation_id: params.conversation_id,
            message_id: params.message_id,
          },
        },
      }
    );

    // The official API declares no response body for a successful delete.
    if (error || !response.ok) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ response, error }),
          },
        ],
      };
    }

    const output = {
      message_id: params.message_id,
      conversation_id: params.conversation_id,
      status: response.status,
    };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : `Message #${params.message_id} deleted from conversation #${params.conversation_id}.`;

    return {
      content: [{ type: "text" as const, text }],
      structuredContent: output,
    };
  } catch (error) {
    return {
      content: [{ type: "text" as const, text: handleApiError(error) }],
    };
  }
}
