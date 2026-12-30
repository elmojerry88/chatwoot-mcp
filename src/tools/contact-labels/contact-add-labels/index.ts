/** Replace the labels assigned to a contact with the supplied list. */

import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";

export const AddContactLabelsSchema = AccountIdSchema.extend({
  id: z.number().positive().describe("The numeric ID of the contact"),
  labels: z
    .array(z.string())
    .describe("Complete list of labels to assign; this replaces the contact's current labels"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type AddContactLabelsInput = z.infer<typeof AddContactLabelsSchema>;

export async function addContactLabels(params: AddContactLabelsInput) {
  try {
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/contacts/{id}/labels",
      {
        params: {
          path: {
            account_id: params.account_id,
            id: params.id,
          },
        },
        body: {
          labels: params.labels,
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
      labels: data.payload ?? params.labels,
    };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : `Labels for contact #${params.id} updated: ${output.labels.length > 0 ? output.labels.join(", ") : "none"}.`;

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
