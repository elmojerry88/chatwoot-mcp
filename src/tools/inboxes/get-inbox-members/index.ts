import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { GetInboxMembersSchema } from "../schemas.js";
import type { z } from "zod";

export { GetInboxMembersSchema } from "../schemas.js";
export type GetInboxMembersInput = z.infer<typeof GetInboxMembersSchema>;

export async function getInboxMembers(params: GetInboxMembersInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/inbox_members/{inbox_id}",
      {
        params: {
          path: { account_id: params.account_id, inbox_id: params.inbox_id },
        },
      }
    );
    if (error || !data) return inboxFailure(error, response);
    return inboxSuccess(`Members of inbox #${params.inbox_id}`, data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
