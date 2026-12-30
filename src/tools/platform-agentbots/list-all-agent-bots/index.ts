import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handlePlatformAgentBotApiError, redactAgentBot } from "../agent-bot-utils.js";

export const ListAllAgentBotsSchema = ResponseFormatSchema.strict();
export type ListAllAgentBotsInput = z.infer<typeof ListAllAgentBotsSchema>;

export async function listAllAgentBots(params: ListAllAgentBotsInput) {
  try {
    const { data, error, response } = await getPlatformApiClient().GET(
      "/platform/api/v1/agent_bots"
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error, response) }],
      };
    }

    const agentBots = data.map(redactAgentBot);
    const output = { agent_bots: agentBots };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : [
            `# Agent Bots (${agentBots.length})`,
            "",
            ...(agentBots.length === 0
              ? ["No agent bots found."]
              : agentBots.map(
                  (agentBot) =>
                    `- **${agentBot.name ?? "Unnamed agent bot"}**${agentBot.id === undefined ? "" : ` (ID: ${agentBot.id})`}`
                )),
          ].join("\n");

    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handlePlatformAgentBotApiError(error) }] };
  }
}
