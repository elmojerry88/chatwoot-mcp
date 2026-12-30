import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { agentBotApiError, agentBotResult } from "../_shared.js";

export const AgentBotPayloadSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  outgoing_url: z.string().optional(),
  avatar_url: z.string().optional(),
  bot_type: z.number().int().optional(),
  bot_config: z.record(z.string(), z.unknown()).optional(),
}).strict();

export const CreateAnAccountAgentBotSchema = AccountIdSchema
  .merge(AgentBotPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type CreateAnAccountAgentBotInput = z.infer<typeof CreateAnAccountAgentBotSchema>;

export async function createAnAccountAgentBot(params: CreateAnAccountAgentBotInput) {
  try {
    const { account_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/agent_bots",
      {
        params: { path: { account_id } },
        // The OpenAPI schema models bot_config as a free-form object.
        body: body as paths["/api/v1/accounts/{account_id}/agent_bots"]["post"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return agentBotApiError(response, error);
    return agentBotResult(data, response_format, "Agent bot created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
