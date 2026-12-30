import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import { ClientMessagePathSchema } from "../client-message-schemas.js";

export const ListAllConversationMessagesSchema = ClientMessagePathSchema
  .merge(ResponseFormatSchema)
  .strict();
export type ListAllConversationMessagesInput = z.infer<
  typeof ListAllConversationMessagesSchema
>;

export async function listAllConversationMessages(params: ListAllConversationMessagesInput) {
  try {
    const { data, error, response } = await getClientApiClient().GET(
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
      }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = { conversation_id: params.conversation_id, messages: data };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : [
            `# Messages in Conversation #${params.conversation_id} (${data.length})`,
            "",
            ...(data.length === 0
              ? ["No messages found."]
              : data.map(
                  (message) =>
                    `- **Message #${message.id ?? "unknown"}**: ${message.content ?? "(attachment-only message)"}`
                )),
          ].join("\n");

    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
