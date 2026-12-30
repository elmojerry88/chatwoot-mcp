import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { platformAccountError, platformAccountSuccess } from "../result.js";

export const GetPlatformAccountSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type GetPlatformAccountInput = z.infer<typeof GetPlatformAccountSchema>;

export async function getPlatformAccount(params: GetPlatformAccountInput) {
  try {
    const { data, error, response } = await getPlatformApiClient().GET(
      "/platform/api/v1/accounts/{account_id}",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error || data === undefined || data === null) {
      return platformAccountError(
        error ?? new Error("Chatwoot returned no platform account data."),
        response
      );
    }
    return platformAccountSuccess(
      "Platform account details",
      data,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return platformAccountError(error);
  }
}
