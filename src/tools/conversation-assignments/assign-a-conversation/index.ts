import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import {
  AccountIdSchema,
  ResponseFormatSchema,
} from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";

export const AssignConversationSchema = AccountIdSchema.extend({
  conversation_id: z.number().int().positive().describe("The numeric ID of the conversation"),
  assignee_id: z.number().positive().optional().describe("The ID of the assignee user"),
  team_id: z.number().positive().optional().describe("The ID of the team"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type AssignConversationInput = z.infer<typeof AssignConversationSchema>;

export async function assignConversation(params: AssignConversationInput) {
  try {
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/assignments",
      {
        params: {
          path: {
            account_id: params.account_id,
            conversation_id: params.conversation_id,
          },
        },
        body: {
          ...(params.assignee_id === undefined
            ? {}
            : { assignee_id: params.assignee_id }),
          ...(params.team_id === undefined ? {} : { team_id: params.team_id }),
        },
      }
    );

    if (error || data === undefined || data === null) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ error, response }),
          },
        ],
      };
    }

    const safeUser = { ...data };
    delete safeUser.access_token;
    delete safeUser.pubsub_token;
    delete safeUser.hmac_identifier;

    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(safeUser, null, 2)
        : `# Conversation assignment\n\n\`\`\`json\n${JSON.stringify(safeUser, null, 2)}\n\`\`\``;

    return {
      content: [{ type: "text" as const, text }],
      structuredContent: safeUser,
    };
  } catch (error) {
    return {
      content: [{ type: "text" as const, text: handleApiError(error) }],
    };
  }
}
