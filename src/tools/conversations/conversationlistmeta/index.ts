import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { ResponseFormat } from "../../../constants.js";
import { conversationError, conversationSuccess } from "../result.js";

export const GetConversationListMetadataSchema = AccountIdSchema.extend({
  status: z.enum(["all", "open", "resolved", "pending", "snoozed"]).default("open"),
  q: z.string().optional(),
  inbox_id: z.number().int().optional(),
  team_id: z.number().int().optional(),
  labels: z.array(z.string()).optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type GetConversationListMetadataInput = z.infer<
  typeof GetConversationListMetadataSchema
>;

export async function getConversationListMetadata(
  params: GetConversationListMetadataInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/conversations/meta",
      {
        params: {
          path: { account_id: params.account_id },
          query: {
            status: params.status,
            q: params.q,
            inbox_id: params.inbox_id,
            team_id: params.team_id,
            labels: params.labels,
          },
        },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation list metadata", data, params.response_format);
  } catch (error) {
    return conversationError(error);
  }
}

export const getConversationListMetadataResponseFormat = ResponseFormat.MARKDOWN;
