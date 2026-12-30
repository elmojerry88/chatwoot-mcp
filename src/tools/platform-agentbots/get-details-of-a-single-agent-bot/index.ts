import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { AgentBotIdSchema } from "../agent-bot-schemas.js";
import { handlePlatformAgentBotApiError, redactAgentBot } from "../agent-bot-utils.js";

export const GetDetailsOfASingleAgentBotSchema = AgentBotIdSchema
  .merge(ResponseFormatSchema)
  .strict();
export type GetDetailsOfASingleAgentBotInput = z.infer<
  typeof GetDetailsOfASingleAgentBotSchema
>;

export async function getDetailsOfASingleAgentBot(params: GetDetailsOfASingleAgentBotInput) {
  try {
    const { data, error, response } = await getPlatformApiClient().GET(
      "/platform/api/v1/agent_bots/{id}",
      { params: { path: { id: params.id } } }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error, response) }],
      };
    }

    const safeAgentBot = redactAgentBot(data);
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(safeAgentBot, null, 2)
        : `Agent bot${safeAgentBot.id === undefined ? "" : ` #${safeAgentBot.id}`} details retrieved successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: safeAgentBot };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error) }] };
  }
}
