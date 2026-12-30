import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";

const LabelFieldsSchema = z.object({
  title: z.string().optional().describe("The label title"),
  description: z.string().optional().describe("A short description for the label"),
  color: z.string().optional().describe("Hex color code for the label"),
  show_on_sidebar: z.boolean().optional().describe("Whether the label should appear in the sidebar"),
});

export const UpdateLabelSchema = AccountIdSchema.extend({
  id: z.number().positive().describe("The numeric ID of the label"),
})
  .merge(LabelFieldsSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateLabelInput = z.infer<typeof UpdateLabelSchema>;

export async function updateLabel(params: UpdateLabelInput) {
  try {
    const body = {
      ...(params.title === undefined ? {} : { title: params.title }),
      ...(params.description === undefined ? {} : { description: params.description }),
      ...(params.color === undefined ? {} : { color: params.color }),
      ...(params.show_on_sidebar === undefined ? {} : { show_on_sidebar: params.show_on_sidebar }),
    };
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/labels/{id}",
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
        : `Label${data.title ? ` "${data.title}"` : ` #${data.id ?? params.id}`} updated successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
