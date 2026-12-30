import { z } from "zod";
import { AgentBotIdSchema } from "../agent-bot-schemas.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handlePlatformAgentBotApiError } from "../agent-bot-utils.js";

export const DeleteAnAgentBotSchema = AgentBotIdSchema.merge(ResponseFormatSchema).strict();
export type DeleteAnAgentBotInput = z.infer<typeof DeleteAnAgentBotSchema>;

export async function deleteAnAgentBot(params: DeleteAnAgentBotInput) {
  try {
    const { error, response } = await getPlatformApiClient().DELETE(
      "/platform/api/v1/agent_bots/{id}",
      { params: { path: { id: params.id } } }
    );

    if (error) {
      return {
        content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error, response) }],
      };
    }

    return {
      content: [
        { type: "text" as const, text: `Agent bot #${params.id} deleted successfully.` },
      ],
    };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error) }] };
  }
}
