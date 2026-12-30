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

export const GetClientConversationSchema = ClientIdentitySchema.extend({
  conversation_id: z.number().int().positive(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetClientConversationInput = z.infer<typeof GetClientConversationSchema>;

export async function getClientConversation(params: GetClientConversationInput) {
  try {
    const { data, error, response } = await getClientApiClient().GET(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}",
      {
        params: {
          path: {
            inbox_identifier: params.inbox_identifier,
            contact_identifier: params.contact_identifier,
            conversation_id: params.conversation_id,
          },
          query: { identifier_hash: params.identifier_hash },
        },
      }
    );
    if (error || data === undefined || data === null) {
      return clientConversationError(
        error ?? new Error("Chatwoot returned no conversation data."),
        response
      );
    }
    return clientConversationSuccess(
      "Client conversation",
      data,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return clientConversationError(error);
  }
}
