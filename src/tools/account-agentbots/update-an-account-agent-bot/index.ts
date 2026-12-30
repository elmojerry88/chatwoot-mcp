import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { AgentBotPayloadSchema } from "../create-an-account-agent-bot/index.js";
import { agentBotApiError, agentBotResult } from "../_shared.js";

export const UpdateAnAccountAgentBotSchema = AccountIdSchema.extend({
  id: z.number().int().describe("The ID of the agent bot"),
})
  .merge(AgentBotPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateAnAccountAgentBotInput = z.infer<typeof UpdateAnAccountAgentBotSchema>;

export async function updateAnAccountAgentBot(params: UpdateAnAccountAgentBotInput) {
  try {
    const { account_id, id, response_format, ...body } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/agent_bots/{id}",
      {
        params: { path: { account_id, id } },
        // The OpenAPI schema models bot_config as a free-form object.
        body: body as paths["/api/v1/accounts/{account_id}/agent_bots/{id}"]["patch"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return agentBotApiError(response, error);
    return agentBotResult(data, response_format, "Agent bot updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
