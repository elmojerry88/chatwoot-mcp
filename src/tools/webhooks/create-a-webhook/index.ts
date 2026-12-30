import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { webhookApiError, webhookResult } from "../_shared.js";

export const WebhookPayloadSchema = z.object({
  url: z.string().optional().describe("The URL where the events should be sent"),
  name: z.string().optional().describe("The name of the webhook"),
  subscriptions: z.array(z.enum([
    "conversation_created",
    "conversation_status_changed",
    "conversation_updated",
    "message_created",
    "message_updated",
    "contact_created",
    "contact_updated",
    "webwidget_triggered",
    "conversation_typing_on",
    "conversation_typing_off",
    "article_created",
    "article_updated",
    "article_deleted",
  ])).optional().describe("Events to subscribe to"),
}).strict();

export const CreateWebhookSchema = AccountIdSchema
  .merge(WebhookPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type CreateWebhookInput = z.infer<typeof CreateWebhookSchema>;

export async function createWebhook(params: CreateWebhookInput) {
  try {
    const { account_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/webhooks",
      { params: { path: { account_id } }, body }
    );
    if (error) return webhookApiError(response, error);
    return webhookResult(data, response_format, "Webhook created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
