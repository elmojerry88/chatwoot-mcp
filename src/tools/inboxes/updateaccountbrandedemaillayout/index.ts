import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { UpdateAccountBrandedEmailLayoutSchema } from "../schemas.js";
import type { z } from "zod";

export { UpdateAccountBrandedEmailLayoutSchema } from "../schemas.js";
export type UpdateAccountBrandedEmailLayoutInput = z.infer<
  typeof UpdateAccountBrandedEmailLayoutSchema
>;

export async function updateAccountBrandedEmailLayout(
  params: UpdateAccountBrandedEmailLayoutInput
) {
  try {
    const body =
      params.branded_email_layout === undefined
        ? {}
        : { branded_email_layout: params.branded_email_layout };
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/branded_email_layout",
      {
        params: { path: { account_id: params.account_id } },
        body,
      }
    );
    if (error || !data) return inboxFailure(error, response);
    return inboxSuccess(
      "Account branded email layout updated",
      { account_id: params.account_id, ...data },
      params.response_format
    );
  } catch (error) {
    return inboxException(error);
  }
}
