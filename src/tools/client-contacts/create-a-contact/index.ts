import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { clientContactApiError, clientContactResult } from "../_shared.js";

export const PublicContactPayloadSchema = z.object({
  identifier: z.string().optional(),
  identifier_hash: z.string().optional(),
  email: z.string().optional(),
  name: z.string().optional(),
  phone_number: z.string().optional(),
  avatar: z.string().optional(),
  custom_attributes: z.record(z.string(), z.unknown()).optional(),
}).strict();

export const CreateAContactSchema = z.object({
  inbox_identifier: z.string().describe("Identifier obtained from the API inbox channel"),
})
  .merge(PublicContactPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type CreateAContactInput = z.infer<typeof CreateAContactSchema>;

export async function createAContact(params: CreateAContactInput) {
  try {
    const { inbox_identifier, response_format, ...body } = params;
    const { data, error, response } = await getClientApiClient().POST(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts",
      {
        params: { path: { inbox_identifier } },
        // The documented custom_attributes object is free-form in OpenAPI.
        body: body as paths["/public/api/v1/inboxes/{inbox_identifier}/contacts"]["post"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return clientContactApiError(response, error);
    return clientContactResult(data, response_format, "Client contact created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
