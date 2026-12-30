import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { agentError, agentSuccess } from "../result.js";

const AgentRoleSchema = z.enum(["agent", "administrator"]);
const AgentAvailabilitySchema = z.enum(["online", "busy", "offline"]);

export const AddNewAgentToAccountSchema = AccountIdSchema.extend({
  name: z.string(),
  email: z.string(),
  role: AgentRoleSchema,
  availability: AgentAvailabilitySchema.optional(),
  auto_offline: z.boolean().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type AddNewAgentToAccountInput = z.infer<typeof AddNewAgentToAccountSchema>;

export async function addNewAgentToAccount(params: AddNewAgentToAccountInput) {
  try {
    const {
      account_id,
      name,
      email,
      role,
      availability,
      auto_offline,
      response_format,
    } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/agents",
      {
        params: { path: { account_id } },
        body: { name, email, role, availability, auto_offline },
      }
    );
    if (error || data === undefined || data === null) {
      return agentError(error ?? new Error("Chatwoot returned no agent data."), response);
    }
    return agentSuccess("Agent added to account", data, response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return agentError(error);
  }
}
