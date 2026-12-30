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

export const ListClientContactConversationsSchema = ClientIdentitySchema.merge(
  ResponseFormatSchema
).strict();

export type ListClientContactConversationsInput = z.infer<
  typeof ListClientContactConversationsSchema
>;

export async function listClientContactConversations(
  params: ListClientContactConversationsInput
) {
  try {
    const { data, error, response } = await getClientApiClient().GET(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations",
      {
        params: {
          path: {
            inbox_identifier: params.inbox_identifier,
            contact_identifier: params.contact_identifier,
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
      "Client conversations",
      data,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return clientConversationError(error);
  }
}
