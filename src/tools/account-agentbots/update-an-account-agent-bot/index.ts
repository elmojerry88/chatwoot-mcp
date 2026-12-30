import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { createMultipartForm } from "../../../schemas/upload.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { AgentBotPayloadSchema } from "../create-an-account-agent-bot/index.js";
import { agentBotApiError, agentBotResult } from "../_shared.js";

export const UpdateAnAccountAgentBotSchema = AccountIdSchema.extend({
  id: z.number().int().describe("The ID of the agent bot"),
})
  .merge(AgentBotPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict()
  .superRefine((value, context) => {
    if (value.avatar && value.avatar_url) context.addIssue({ code: z.ZodIssueCode.custom, message: "Provide avatar bytes or avatar_url, not both", path: ["avatar"] });
  });
export type UpdateAnAccountAgentBotInput = z.infer<typeof UpdateAnAccountAgentBotSchema>;

export async function updateAnAccountAgentBot(params: UpdateAnAccountAgentBotInput) {
  try {
    const { account_id, id, response_format, avatar, ...body } = params;
    const requestBody = avatar
      ? createMultipartForm(body, [{ fieldName: "avatar", file: avatar }])
      : body;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/agent_bots/{id}",
      {
        params: { path: { account_id, id } },
        // The OpenAPI schema models bot_config as a free-form object.
        body: requestBody as unknown as paths["/api/v1/accounts/{account_id}/agent_bots/{id}"]["patch"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return agentBotApiError(response, error);
    return agentBotResult(data, response_format, "Agent bot updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
