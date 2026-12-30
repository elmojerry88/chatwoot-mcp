import { z } from "zod";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

const SortBySchema = z.enum([
  "last_activity_at_asc",
  "last_activity_at_desc",
  "last_message_at_desc",
  "last_message_at_asc",
  "created_at_asc",
  "created_at_desc",
  "priority_asc",
  "priority_desc",
  "waiting_since_asc",
  "waiting_since_desc",
  "priority_desc_created_at_asc",
  "unread",
]);

const ConversationFilterSchema = z
  .object({
    attribute_key: z.string().optional(),
    filter_operator: z
      .enum(["equal_to", "not_equal_to", "contains", "does_not_contain"])
      .optional(),
    values: z.array(z.string()).optional(),
    timezone: z.string().optional(),
    query_operator: z.enum(["AND", "OR"]).optional(),
  })
  .strict();

export const FilterConversationsSchema = AccountIdSchema.extend({
  page: z.number().optional(),
  sort_by: SortBySchema.default("last_activity_at_desc"),
  payload: z.array(ConversationFilterSchema).optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type FilterConversationsInput = z.infer<typeof FilterConversationsSchema>;

export async function filterConversations(params: FilterConversationsInput) {
  try {
    const { account_id, page, sort_by, payload, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/filter",
      {
        params: { path: { account_id }, query: { page, sort_by } },
        body: { payload },
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Filtered conversations", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
