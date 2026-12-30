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

export const CreateLabelSchema = AccountIdSchema.extend(LabelFieldsSchema.shape)
  .merge(ResponseFormatSchema)
  .strict();
export type CreateLabelInput = z.infer<typeof CreateLabelSchema>;

export async function createLabel(params: CreateLabelInput) {
  try {
    const body = {
      ...(params.title === undefined ? {} : { title: params.title }),
      ...(params.description === undefined ? {} : { description: params.description }),
      ...(params.color === undefined ? {} : { color: params.color }),
      ...(params.show_on_sidebar === undefined ? {} : { show_on_sidebar: params.show_on_sidebar }),
    };
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/labels",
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
        : `Label${data.title ? ` "${data.title}"` : ""} created successfully${data.id === undefined ? "." : ` (ID: ${data.id}).`}`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
