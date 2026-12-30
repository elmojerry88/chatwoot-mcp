import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { WebhookPayloadSchema } from "../create-a-webhook/index.js";
import { webhookApiError, webhookResult } from "../_shared.js";

export const UpdateWebhookSchema = AccountIdSchema.extend({
  webhook_id: z.number().int().describe("The numeric ID of the webhook"),
})
  .merge(WebhookPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateWebhookInput = z.infer<typeof UpdateWebhookSchema>;

export async function updateWebhook(params: UpdateWebhookInput) {
  try {
    const { account_id, webhook_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/webhooks/{webhook_id}",
      { params: { path: { account_id, webhook_id } }, body }
    );
    if (error) return webhookApiError(response, error);
    return webhookResult(data, response_format, "Webhook updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
