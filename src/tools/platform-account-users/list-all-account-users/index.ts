import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { accountUserApiError, accountUserResult } from "../_shared.js";

export const ListAllAccountUsersSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type ListAllAccountUsersInput = z.infer<typeof ListAllAccountUsersSchema>;

export async function listAllAccountUsers(params: ListAllAccountUsersInput) {
  try {
    const { data, error, response } = await getPlatformApiClient().GET(
      "/platform/api/v1/accounts/{account_id}/account_users",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error) return accountUserApiError(response, error);
    return accountUserResult(data, params.response_format, "Platform account users returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
