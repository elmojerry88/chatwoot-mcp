import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { AgentBotCreateUpdatePayloadSchema } from "../agent-bot-schemas.js";
import { handlePlatformAgentBotApiError, redactAgentBot } from "../agent-bot-utils.js";

export const CreateAnAgentBotSchema = AgentBotCreateUpdatePayloadSchema
  .merge(ResponseFormatSchema)
  .strict();
export type CreateAnAgentBotInput = z.infer<typeof CreateAnAgentBotSchema>;

export async function createAnAgentBot(params: CreateAnAgentBotInput) {
  try {
    const { response_format, ...body } = params;
    const { data, error, response } = await getPlatformApiClient().POST(
      "/platform/api/v1/agent_bots",
      { body }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error, response) }],
      };
    }

    const safeAgentBot = redactAgentBot(data);
    const text =
      response_format === ResponseFormat.JSON
        ? JSON.stringify(safeAgentBot, null, 2)
        : `Agent bot${safeAgentBot.id === undefined ? "" : ` #${safeAgentBot.id}`} created successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: safeAgentBot };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error) }] };
  }
}
