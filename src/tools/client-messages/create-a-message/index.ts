import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import {
  ClientMessagePathSchema,
  PublicMessageCreatePayloadSchema,
} from "../client-message-schemas.js";

export const CreateClientMessageSchema = ClientMessagePathSchema
  .merge(PublicMessageCreatePayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type CreateClientMessageInput = z.infer<typeof CreateClientMessageSchema>;

export async function createClientMessage(params: CreateClientMessageInput) {
  try {
    const body = {
      ...(params.content === undefined ? {} : { content: params.content }),
      ...(params.echo_id === undefined ? {} : { echo_id: params.echo_id }),
    };
    const { data, error, response } = await getClientApiClient().POST(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages",
      {
        params: {
          path: {
            inbox_identifier: params.inbox_identifier,
            contact_identifier: params.contact_identifier,
            conversation_id: params.conversation_id,
          },
          ...(params.identifier_hash === undefined
            ? {}
            : { query: { identifier_hash: params.identifier_hash } }),
        },
        body,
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
        : `Message${data.id === undefined ? "" : ` #${data.id}`} created in conversation #${params.conversation_id}.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
