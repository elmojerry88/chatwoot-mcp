import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import { clientConversationError, clientConversationSuccess } from "../result.js";

const ClientIdentitySchema = z.object({
  inbox_identifier: z.string(),
  contact_identifier: z.string(),
  identifier_hash: z.string().optional(),
});

export const ToggleClientTypingStatusSchema = ClientIdentitySchema.extend({
  conversation_id: z.number().int().positive(),
  typing_status: z.enum(["on", "off"]),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ToggleClientTypingStatusInput = z.infer<
  typeof ToggleClientTypingStatusSchema
>;

export async function toggleClientTypingStatus(params: ToggleClientTypingStatusInput) {
  try {
    const {
      inbox_identifier,
      contact_identifier,
      conversation_id,
      identifier_hash,
      typing_status,
      response_format,
    } = params;
    const { data, error, response } = await getClientApiClient().POST(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_typing",
      {
        params: {
          path: { inbox_identifier, contact_identifier, conversation_id },
          query: { identifier_hash, typing_status },
        },
        body: { typing_status },
      }
    );
    if (error) return clientConversationError(error, response);
    return clientConversationSuccess(
      "Client typing status updated",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return clientConversationError(error);
  }
}
