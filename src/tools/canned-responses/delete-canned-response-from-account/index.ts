import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";

export const DeleteCannedResponseFromAccountSchema = AccountIdSchema.extend({
  id: z.number().int().positive().describe("The ID of the canned response to delete"),
})
  .merge(ResponseFormatSchema)
  .strict();
export type DeleteCannedResponseFromAccountInput = z.infer<
  typeof DeleteCannedResponseFromAccountSchema
>;

export async function deleteCannedResponseFromAccount(
  params: DeleteCannedResponseFromAccountInput
) {
  try {
    const { error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/canned_responses/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );

    // The official contract declares a successful 200 without a response body.
    if (error || !response.ok) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = { id: params.id, status: response.status };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : `Canned response #${params.id} deleted successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
