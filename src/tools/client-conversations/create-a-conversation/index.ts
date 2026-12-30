import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import { clientConversationError, clientConversationSuccess } from "../result.js";

const ClientIdentitySchema = z.object({
  inbox_identifier: z.string(),
  contact_identifier: z.string(),
  identifier_hash: z.string().optional(),
});

export const CreateClientConversationSchema = ClientIdentitySchema.extend({
  custom_attributes: z.record(z.string(), z.unknown()).optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type CreateClientConversationInput = z.infer<
  typeof CreateClientConversationSchema
>;

export async function createClientConversation(params: CreateClientConversationInput) {
  try {
    const { inbox_identifier, contact_identifier, identifier_hash, custom_attributes, response_format } = params;
    // Swagger documents arbitrary custom attribute keys but generates an empty record type.
    const body = { custom_attributes } as unknown as paths["/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations"]["post"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getClientApiClient().POST(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations",
      {
        params: {
          path: { inbox_identifier, contact_identifier },
          query: { identifier_hash },
        },
        body,
      }
    );
    if (error || data === undefined || data === null) {
      return clientConversationError(
        error ?? new Error("Chatwoot returned no conversation data."),
        response
      );
    }
    return clientConversationSuccess(
      "Client conversation created",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return clientConversationError(error);
  }
}
