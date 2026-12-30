import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { agentError, agentSuccess } from "../result.js";

export const DeleteAgentFromAccountSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("The ID of the agent to be deleted."),
})
  .merge(ResponseFormatSchema)
  .strict();

export type DeleteAgentFromAccountInput = z.infer<typeof DeleteAgentFromAccountSchema>;

export async function deleteAgentFromAccount(params: DeleteAgentFromAccountInput) {
  try {
    const { error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/agents/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return agentError(error, response);
    return agentSuccess(
      "Agent removed from account",
      undefined,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return agentError(error);
  }
}
