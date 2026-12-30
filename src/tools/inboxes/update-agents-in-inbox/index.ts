import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { UpdateAgentsInInboxSchema } from "../schemas.js";
import type { z } from "zod";

export { UpdateAgentsInInboxSchema } from "../schemas.js";
export type UpdateAgentsInInboxInput = z.infer<typeof UpdateAgentsInInboxSchema>;

export async function updateAgentsInInbox(params: UpdateAgentsInInboxInput) {
  try {
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/inbox_members",
      {
        params: { path: { account_id: params.account_id } },
        body: { inbox_id: params.inbox_id, user_ids: params.user_ids },
      }
    );
    if (error || !data) return inboxFailure(error, response);
    return inboxSuccess(`Agents updated for inbox #${params.inbox_id}`, data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
