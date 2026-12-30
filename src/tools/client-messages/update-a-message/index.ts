import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import {
  ClientMessagePathSchema,
  PublicMessageSubmittedValuesSchema,
} from "../client-message-schemas.js";

export const UpdateClientMessageSchema = ClientMessagePathSchema.extend({
  message_id: z.number().int().describe("The numeric ID of the message"),
  submitted_values: PublicMessageSubmittedValuesSchema.optional().describe(
    "Submitted custom attribute values or a CSAT survey response"
  ),
})
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateClientMessageInput = z.infer<typeof UpdateClientMessageSchema>;

export async function updateClientMessage(params: UpdateClientMessageInput) {
  try {
    const { data, error, response } = await getClientApiClient().PATCH(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages/{message_id}",
      {
        params: {
          path: {
            inbox_identifier: params.inbox_identifier,
            contact_identifier: params.contact_identifier,
            conversation_id: params.conversation_id,
            message_id: params.message_id,
          },
          ...(params.identifier_hash === undefined
            ? {}
            : { query: { identifier_hash: params.identifier_hash } }),
        },
        body:
          params.submitted_values === undefined
            ? {}
            : { submitted_values: params.submitted_values },
      }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(data, null, 2)
        : `Message${data.id === undefined ? "" : ` #${data.id}`} updated successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
