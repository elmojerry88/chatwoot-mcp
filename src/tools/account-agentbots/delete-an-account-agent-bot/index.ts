import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { agentBotApiError, agentBotNoContentResult } from "../_shared.js";

export const DeleteAnAccountAgentBotSchema = AccountIdSchema.extend({
  id: z.number().int().describe("The ID of the agent bot"),
}).merge(ResponseFormatSchema).strict();
export type DeleteAnAccountAgentBotInput = z.infer<typeof DeleteAnAccountAgentBotSchema>;

export async function deleteAnAccountAgentBot(params: DeleteAnAccountAgentBotInput) {
  try {
    const { response, error } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/agent_bots/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return agentBotApiError(response, error);
    return agentBotNoContentResult(params.response_format);
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
