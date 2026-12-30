import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { AgentBotCreateUpdatePayloadSchema, AgentBotIdSchema } from "../agent-bot-schemas.js";
import { handlePlatformAgentBotApiError, redactAgentBot } from "../agent-bot-utils.js";

export const UpdateAnAgentBotSchema = AgentBotIdSchema
  .merge(AgentBotCreateUpdatePayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateAnAgentBotInput = z.infer<typeof UpdateAnAgentBotSchema>;

export async function updateAnAgentBot(params: UpdateAnAgentBotInput) {
  try {
    const { id, response_format, ...body } = params;
    const { data, error, response } = await getPlatformApiClient().PATCH(
      "/platform/api/v1/agent_bots/{id}",
      { params: { path: { id } }, body }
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
        : `Agent bot${safeAgentBot.id === undefined ? "" : ` #${safeAgentBot.id}`} updated successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: safeAgentBot };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error) }] };
  }
}
