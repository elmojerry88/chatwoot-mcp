import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { agentBotApiError, agentBotResult } from "../_shared.js";

export const ListAllAccountAgentBotsSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type ListAllAccountAgentBotsInput = z.infer<typeof ListAllAccountAgentBotsSchema>;

export async function listAllAccountAgentBots(params: ListAllAccountAgentBotsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/agent_bots",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error) return agentBotApiError(response, error);
    return agentBotResult(data, params.response_format, "Account agent bots returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
