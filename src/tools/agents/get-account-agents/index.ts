import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { agentError, agentSuccess } from "../result.js";

export const GetAccountAgentsSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type GetAccountAgentsInput = z.infer<typeof GetAccountAgentsSchema>;

export async function getAccountAgents(params: GetAccountAgentsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/agents",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error || data === undefined || data === null) {
      return agentError(error ?? new Error("Chatwoot returned no agent data."), response);
    }
    return agentSuccess("Account agents", data, params.response_format ?? ResponseFormat.MARKDOWN);
  } catch (error) {
    return agentError(error);
  }
}
