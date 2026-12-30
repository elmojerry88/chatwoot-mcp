import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { GetInboxAgentBotSchema } from "../schemas.js";
import type { z } from "zod";

export { GetInboxAgentBotSchema } from "../schemas.js";
export type GetInboxAgentBotInput = z.infer<typeof GetInboxAgentBotSchema>;

export async function getInboxAgentBot(params: GetInboxAgentBotInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/inboxes/{id}/agent_bot",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return inboxFailure(error, response);
    if (response.status === 204) {
      return inboxSuccess(
        `Agent bot for inbox #${params.id}`,
        { inbox_id: params.id, agent_bot: null },
        params.response_format
      );
    }
    if (!data) return inboxFailure(error, response);
    const { access_token: _accessToken, ...safeAgentBot } = data;
    return inboxSuccess(
      `Agent bot for inbox #${params.id}`,
      { inbox_id: params.id, agent_bot: safeAgentBot },
      params.response_format
    );
  } catch (error) {
    return inboxException(error);
  }
}
