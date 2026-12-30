import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { agentError, agentSuccess } from "../result.js";

const AgentRoleSchema = z.enum(["agent", "administrator"]);
const AgentAvailabilitySchema = z.enum(["online", "busy", "offline"]);

export const UpdateAgentInAccountSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("The ID of the agent to be updated."),
  role: AgentRoleSchema,
  availability: AgentAvailabilitySchema.optional(),
  auto_offline: z.boolean().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type UpdateAgentInAccountInput = z.infer<typeof UpdateAgentInAccountSchema>;

export async function updateAgentInAccount(params: UpdateAgentInAccountInput) {
  try {
    const { account_id, id, role, availability, auto_offline, response_format } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/agents/{id}",
      {
        params: { path: { account_id, id } },
        body: { role, availability, auto_offline },
      }
    );
    if (error || data === undefined || data === null) {
      return agentError(error ?? new Error("Chatwoot returned no agent data."), response);
    }
    return agentSuccess("Agent updated", data, response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return agentError(error);
  }
}
