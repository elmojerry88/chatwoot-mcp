import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { DeleteAgentInInboxSchema } from "../schemas.js";
import type { z } from "zod";

export { DeleteAgentInInboxSchema } from "../schemas.js";
export type DeleteAgentInInboxInput = z.infer<typeof DeleteAgentInInboxSchema>;

export async function deleteAgentInInbox(params: DeleteAgentInInboxInput) {
  try {
    const { data, error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/inbox_members",
      {
        params: { path: { account_id: params.account_id } },
        body: { inbox_id: params.inbox_id, user_ids: params.user_ids },
      }
    );
    if (error) return inboxFailure(error, response);
    if (response.status === 200 && data === undefined) {
      return inboxSuccess(
        `Agents removed from inbox #${params.inbox_id}`,
        { inbox_id: params.inbox_id, user_ids: params.user_ids },
        params.response_format
      );
    }
    if (!data) return inboxFailure(error, response);
    return inboxSuccess(`Agents removed from inbox #${params.inbox_id}`, data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
