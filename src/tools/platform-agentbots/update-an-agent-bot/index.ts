import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { createMultipartForm } from "../../../schemas/upload.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { AgentBotCreateUpdatePayloadSchema, AgentBotIdSchema } from "../agent-bot-schemas.js";
import { handlePlatformAgentBotApiError, redactAgentBot } from "../agent-bot-utils.js";

export const UpdateAnAgentBotSchema = AgentBotIdSchema
  .merge(AgentBotCreateUpdatePayloadSchema)
  .merge(ResponseFormatSchema)
  .strict()
  .superRefine((value, context) => {
    if (value.avatar && value.avatar_url) context.addIssue({ code: z.ZodIssueCode.custom, message: "Provide avatar bytes or avatar_url, not both", path: ["avatar"] });
  });
export type UpdateAnAgentBotInput = z.infer<typeof UpdateAnAgentBotSchema>;

export async function updateAnAgentBot(params: UpdateAnAgentBotInput) {
  try {
    const { id, response_format, avatar, ...body } = params;
    const requestBody = avatar
      ? createMultipartForm(body, [{ fieldName: "avatar", file: avatar }])
      : body;
    const { data, error, response } = await getPlatformApiClient().PATCH(
      "/platform/api/v1/agent_bots/{id}",
      { params: { path: { id } }, body: requestBody as unknown as paths["/platform/api/v1/agent_bots/{id}"]["patch"]["requestBody"]["content"]["application/json"] }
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
