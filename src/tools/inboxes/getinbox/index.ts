import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { GetInboxSchema } from "../schemas.js";
import type { z } from "zod";

export { GetInboxSchema } from "../schemas.js";
export type GetInboxInput = z.infer<typeof GetInboxSchema>;

export async function getInbox(params: GetInboxInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/inboxes/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error || !data) return inboxFailure(error, response);
    return inboxSuccess(`Inbox #${params.id}`, data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
