import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { GetAccountBrandedEmailLayoutSchema } from "../schemas.js";
import type { z } from "zod";

export { GetAccountBrandedEmailLayoutSchema } from "../schemas.js";
export type GetAccountBrandedEmailLayoutInput = z.infer<
  typeof GetAccountBrandedEmailLayoutSchema
>;

export async function getAccountBrandedEmailLayout(
  params: GetAccountBrandedEmailLayoutInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/branded_email_layout",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error || !data) return inboxFailure(error, response);

    const layout = data.branded_email_layout ?? null;
    return inboxSuccess(
      "Account branded email layout",
      { account_id: params.account_id, branded_email_layout: layout },
      params.response_format
    );
  } catch (error) {
    return inboxException(error);
  }
}
