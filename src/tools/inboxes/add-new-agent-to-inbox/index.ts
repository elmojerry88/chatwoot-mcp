import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { AddNewAgentToInboxSchema } from "../schemas.js";
import type { z } from "zod";

export { AddNewAgentToInboxSchema } from "../schemas.js";
export type AddNewAgentToInboxInput = z.infer<typeof AddNewAgentToInboxSchema>;

export async function addNewAgentToInbox(params: AddNewAgentToInboxInput) {
  try {
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/inbox_members",
      {
        params: { path: { account_id: params.account_id } },
        body: { inbox_id: params.inbox_id, user_ids: params.user_ids },
      }
    );
    if (error || !data) return inboxFailure(error, response);
    return inboxSuccess(`Agents added to inbox #${params.inbox_id}`, data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
