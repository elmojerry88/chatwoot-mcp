import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { CannedResponsePayloadSchema } from "../canned-response-payload.js";

export const UpdateCannedResponseInAccountSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("The ID of the canned response to update"),
})
  .merge(CannedResponsePayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateCannedResponseInAccountInput = z.infer<
  typeof UpdateCannedResponseInAccountSchema
>;

export async function updateCannedResponseInAccount(
  params: UpdateCannedResponseInAccountInput
) {
  try {
    const body = {
      ...(params.content === undefined ? {} : { content: params.content }),
      ...(params.short_code === undefined ? {} : { short_code: params.short_code }),
      ...(params.visibility === undefined ? {} : { visibility: params.visibility }),
      ...(params.files === undefined ? {} : { files: params.files }),
    };
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/canned_responses/{id}",
      {
        params: { path: { account_id: params.account_id, id: params.id } },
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
        : `Canned response /${data.short_code} updated successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
