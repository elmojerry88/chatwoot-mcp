import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { accountError, accountSuccess } from "../result.js";

export const GetAccountDetailsSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type GetAccountDetailsInput = z.infer<typeof GetAccountDetailsSchema>;

export async function getAccountDetails(params: GetAccountDetailsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error || data === undefined || data === null) {
      return accountError(error ?? new Error("Chatwoot returned no account data."), response);
    }
    return accountSuccess(
      "Account details",
      data,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return accountError(error);
  }
}
