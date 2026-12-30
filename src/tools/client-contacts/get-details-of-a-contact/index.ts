import { z } from "zod";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { clientContactApiError, clientContactResult } from "../_shared.js";

export const GetDetailsOfAContactSchema = z.object({
  inbox_identifier: z.string().describe("Identifier obtained from the API inbox channel"),
  contact_identifier: z.string().describe("Source ID of the contact obtained on contact creation"),
})
  .merge(ResponseFormatSchema)
  .strict();
export type GetDetailsOfAContactInput = z.infer<typeof GetDetailsOfAContactSchema>;

export async function getDetailsOfAContact(params: GetDetailsOfAContactInput) {
  try {
    const { data, error, response } = await getClientApiClient().GET(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}",
      {
        params: {
          path: {
            inbox_identifier: params.inbox_identifier,
            contact_identifier: params.contact_identifier,
          },
        },
      }
    );
    if (error) return clientContactApiError(response, error);
    return clientContactResult(data, params.response_format, "Client contact details returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
