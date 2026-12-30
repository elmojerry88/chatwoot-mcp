/** List labels currently assigned to a contact. */

import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";

export const ListContactLabelsSchema = AccountIdSchema.extend({
  id: z.number().positive().describe("The numeric ID of the contact"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ListContactLabelsInput = z.infer<typeof ListContactLabelsSchema>;

export async function listContactLabels(params: ListContactLabelsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/contacts/{id}/labels",
      {
        params: {
          path: {
            account_id: params.account_id,
            id: params.id,
          },
        },
      }
    );

    if (error || !data) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ response, error }),
          },
        ],
      };
    }

    const output = {
      contact_id: params.id,
      labels: data.payload ?? [],
    };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : output.labels.length > 0
          ? `# Labels for Contact #${params.id}\n\n${output.labels.map((label) => `- ${label}`).join("\n")}`
          : `Contact #${params.id} has no labels.`;

    return {
      content: [{ type: "text" as const, text }],
      structuredContent: output,
    };
  } catch (error) {
    return {
      content: [{ type: "text" as const, text: handleApiError(error) }],
    };
  }
}
