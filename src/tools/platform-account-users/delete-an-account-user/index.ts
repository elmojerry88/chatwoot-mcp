import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";

export const DeleteAnAccountUserSchema = AccountIdSchema.extend({
  user_id: z.number().int().positive().describe("The numeric ID of the account user to remove"),
  confirm_delete: z.literal(true).describe(
    "Explicitly confirm removing this account user. This confirmation is local to MCP and is not sent to Chatwoot."
  ),
})
  .merge(ResponseFormatSchema)
  .strict();

export type DeleteAnAccountUserInput = z.infer<typeof DeleteAnAccountUserSchema>;

type DeleteAccountUserRequestOptions = {
  params: {
    path: { account_id: number };
    query: { user_id: number };
  };
  parseAs: "text";
};

type DeleteAccountUserResponse = {
  data?: unknown;
  error?: unknown;
  response: Response;
};

const ACCOUNT_USERS_DELETE_PATH = "/platform/api/v1/accounts/{account_id}/account_users" as const;

function toolError(message: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true,
  };
}

export async function deleteAnAccountUser(params: DeleteAnAccountUserInput) {
  const parsed = DeleteAnAccountUserSchema.safeParse(params);
  if (!parsed.success) {
    return toolError("Error: user_id must be a positive integer and confirm_delete must be true.");
  }

  const { account_id, user_id, confirm_delete: _confirmation, response_format } = parsed.data;
  try {
    const client = getPlatformApiClient();
    // The v4.21.0 Swagger omits this selector. The official Rails controller
    // permits user_id from params, so send it as a query parameter without
    // widening the generated OpenAPI types or adding undocumented fields.
    const deleteAccountUser = client.DELETE as unknown as (
      path: typeof ACCOUNT_USERS_DELETE_PATH,
      options: DeleteAccountUserRequestOptions
    ) => Promise<DeleteAccountUserResponse>;

    const { error, response } = await deleteAccountUser(ACCOUNT_USERS_DELETE_PATH, {
      params: {
        path: { account_id },
        query: { user_id },
      },
      parseAs: "text",
    });

    if (error || !response.ok) {
      return toolError(handleApiError({ response, error }));
    }

    const output = {
      account_id,
      user_id,
      request_accepted: true,
      http_status: response.status,
      deletion_confirmed: false,
      detail: "Chatwoot returned no response body; HTTP success does not confirm that the account user existed or was removed.",
    };

    return {
      content: [{
        type: "text" as const,
        text: response_format === ResponseFormat.JSON
          ? JSON.stringify(output, null, 2)
          : `Delete request accepted with HTTP ${response.status}. Chatwoot returned no response body, so the user's existence and removal cannot be confirmed.`,
      }],
      structuredContent: output,
    };
  } catch (error) {
    return toolError(handleApiError(error));
  }
}
