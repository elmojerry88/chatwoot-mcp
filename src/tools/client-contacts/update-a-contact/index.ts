import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { PublicContactPayloadSchema } from "../create-a-contact/index.js";
import { clientContactApiError, clientContactResult } from "../_shared.js";

export const UpdateAContactSchema = z.object({
  inbox_identifier: z.string().describe("Identifier obtained from the API inbox channel"),
  contact_identifier: z.string().describe("Source ID of the contact obtained on contact creation"),
})
  .merge(PublicContactPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateAContactInput = z.infer<typeof UpdateAContactSchema>;

export async function updateAContact(params: UpdateAContactInput) {
  try {
    const { inbox_identifier, contact_identifier, response_format, ...body } = params;
    const { data, error, response } = await getClientApiClient().PATCH(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}",
      {
        params: { path: { inbox_identifier, contact_identifier } },
        // The documented custom_attributes object is free-form in OpenAPI.
        body: body as paths["/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}"]["patch"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return clientContactApiError(response, error);
    return clientContactResult(data, response_format, "Client contact updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
