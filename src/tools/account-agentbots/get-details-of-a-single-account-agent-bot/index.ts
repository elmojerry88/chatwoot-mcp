import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { agentBotApiError, agentBotResult } from "../_shared.js";

export const GetDetailsOfASingleAccountAgentBotSchema = AccountIdSchema.extend({
  id: z.number().int().describe("The ID of the agent bot"),
}).merge(ResponseFormatSchema).strict();
export type GetDetailsOfASingleAccountAgentBotInput = z.infer<typeof GetDetailsOfASingleAccountAgentBotSchema>;

export async function getDetailsOfASingleAccountAgentBot(params: GetDetailsOfASingleAccountAgentBotInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/agent_bots/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return agentBotApiError(response, error);
    return agentBotResult(data, params.response_format, "Agent bot details returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
