import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { CannedResponsePayloadSchema } from "../canned-response-payload.js";

export const AddNewCannedResponseToAccountSchema = AccountIdSchema
  .extend(CannedResponsePayloadSchema.shape)
  .merge(ResponseFormatSchema)
  .strict();
export type AddNewCannedResponseToAccountInput = z.infer<
  typeof AddNewCannedResponseToAccountSchema
>;

export async function addNewCannedResponseToAccount(
  params: AddNewCannedResponseToAccountInput
) {
  try {
    const body = {
      ...(params.content === undefined ? {} : { content: params.content }),
      ...(params.short_code === undefined ? {} : { short_code: params.short_code }),
      ...(params.visibility === undefined ? {} : { visibility: params.visibility }),
      ...(params.files === undefined ? {} : { files: params.files }),
    };
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/canned_responses",
      {
        params: { path: { account_id: params.account_id } },
        body,
      }
    );

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(data, null, 2)
        : `Canned response /${data.short_code} created successfully (ID: ${data.id}).`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
