import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { conversationError, conversationSuccess } from "../result.js";

const TemplateParamsSchema = z
  .object({
    name: z.string().optional(),
    category: z.string().optional(),
    language: z.string().optional(),
    processed_params: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

export const CreateConversationSchema = AccountIdSchema.extend({
  source_id: z.string().describe("Conversation source ID"),
  inbox_id: z.number().int().optional(),
  contact_id: z.number().int().optional(),
  additional_attributes: z.record(z.string(), z.unknown()).optional(),
  custom_attributes: z.record(z.string(), z.unknown()).optional(),
  status: z.enum(["open", "resolved", "pending"]).optional(),
  assignee_id: z.number().int().optional(),
  team_id: z.number().int().optional(),
  snoozed_until: z.string().datetime().optional(),
  message: z
    .object({
      content: z.string(),
      template_params: TemplateParamsSchema.optional(),
    })
    .strict()
    .optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type CreateConversationInput = z.infer<typeof CreateConversationSchema>;

export async function createConversation(params: CreateConversationInput) {
  try {
    const {
      account_id,
      response_format,
      ...body
    } = params;
    // The OpenAPI object schemas omit additionalProperties, so the generated
    // type is Record<string, never> even though the contract documents these
    // attribute maps as accepted JSON objects.
    const requestBody = body as unknown as paths["/api/v1/accounts/{account_id}/conversations"]["post"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/conversations",
      {
        params: { path: { account_id } },
        body: requestBody,
      }
    );
    if (error) return conversationError(error, response);
    return conversationSuccess("Conversation created", data, response_format);
  } catch (error) {
    return conversationError(error);
  }
}
