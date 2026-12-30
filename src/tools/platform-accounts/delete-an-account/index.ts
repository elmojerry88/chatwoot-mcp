import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { platformAccountError, platformAccountSuccess } from "../result.js";

export const DeletePlatformAccountSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type DeletePlatformAccountInput = z.infer<typeof DeletePlatformAccountSchema>;

export async function deletePlatformAccount(params: DeletePlatformAccountInput) {
  try {
    const { error, response } = await getPlatformApiClient().DELETE(
      "/platform/api/v1/accounts/{account_id}",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error) return platformAccountError(error, response);
    return platformAccountSuccess(
      "Platform account deleted",
      undefined,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return platformAccountError(error);
  }
}
