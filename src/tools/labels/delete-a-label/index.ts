import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";

export const DeleteLabelSchema = AccountIdSchema.extend({
  id: z.number().positive().describe("The numeric ID of the label"),
})
  .merge(ResponseFormatSchema)
  .strict();
export type DeleteLabelInput = z.infer<typeof DeleteLabelSchema>;

export async function deleteLabel(params: DeleteLabelInput) {
  try {
    const { error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/labels/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );

    // The v4.21.0 contract declares a 200 success with no response body.
    if (error || !response.ok) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = { id: params.id, status: response.status };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : `Label #${params.id} deleted successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
