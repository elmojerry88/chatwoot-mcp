import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { UpdateInboxAgentBotSchema } from "../schemas.js";
import type { z } from "zod";

export { UpdateInboxAgentBotSchema } from "../schemas.js";
export type UpdateInboxAgentBotInput = z.infer<typeof UpdateInboxAgentBotSchema>;

export async function updateInboxAgentBot(params: UpdateInboxAgentBotInput) {
  try {
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/inboxes/{id}/set_agent_bot",
      {
        params: { path: { account_id: params.account_id, id: params.id } },
        body: { agent_bot: params.agent_bot },
      }
    );
    if (error) return inboxFailure(error, response);
    if (response.status === 204) {
      return inboxSuccess(
        `Agent bot for inbox #${params.id}`,
        { inbox_id: params.id, agent_bot: params.agent_bot },
        params.response_format
      );
    }
    if (!data) return inboxFailure(error, response);
    return inboxSuccess(`Agent bot for inbox #${params.id}`, data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
