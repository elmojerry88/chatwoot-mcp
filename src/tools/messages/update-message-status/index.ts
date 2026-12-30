/**
 * Update delivery status for a message in an API channel inbox.
 */

import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";

export const UpdateMessageStatusSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive().describe("The numeric ID of the conversation"),
  message_id: z.number().int().positive().describe("The numeric ID of the message"),
  status: z
    .enum(["sent", "delivered", "read", "failed"])
    .describe("The new delivery status of the message"),
  external_error: z
    .string()
    .optional()
    .describe("Error description stored when status is failed"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type UpdateMessageStatusInput = z.infer<typeof UpdateMessageStatusSchema>;

export async function updateMessageStatus(params: UpdateMessageStatusInput) {
  try {
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}",
      {
        params: {
          path: {
            account_id: params.account_id,
            conversation_id: params.conversation_id,
            message_id: params.message_id,
          },
        },
        body: {
          status: params.status,
          ...(params.external_error === undefined
            ? {}
            : { external_error: params.external_error }),
        },
      }
    );

    if (error || !data) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ response, error }),
          },
        ],
      };
    }

    const output = data;
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : `Message #${params.message_id} status updated to ${params.status}.`;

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
