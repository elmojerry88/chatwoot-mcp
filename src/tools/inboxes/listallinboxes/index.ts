import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { ListInboxesSchema } from "../schemas.js";
import type { z } from "zod";

export { ListInboxesSchema } from "../schemas.js";
export type ListInboxesInput = z.infer<typeof ListInboxesSchema>;

export async function listInboxes(params: ListInboxesInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/inboxes",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error || !data) return inboxFailure(error, response);
    return inboxSuccess("Chatwoot inboxes", data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
