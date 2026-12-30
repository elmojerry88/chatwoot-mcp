import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { accountUserApiError, accountUserResult } from "../_shared.js";

export const AccountUserPayloadSchema = z.object({
  user_id: z.number().int().describe("The ID of the user"),
  role: z.string().describe("Whether the user is an administrator or agent"),
}).strict();

export const CreateAnAccountUserSchema = AccountIdSchema
  .merge(AccountUserPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type CreateAnAccountUserInput = z.infer<typeof CreateAnAccountUserSchema>;

export async function createAnAccountUser(params: CreateAnAccountUserInput) {
  try {
    const { account_id, response_format, user_id, role } = params;
    const { data, error, response } = await getPlatformApiClient().POST(
      "/platform/api/v1/accounts/{account_id}/account_users",
      { params: { path: { account_id } }, body: { user_id, role } }
    );
    if (error) return accountUserApiError(response, error);
    return accountUserResult(data, response_format, "Platform account user created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
