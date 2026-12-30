import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { webhookApiError, webhookNoContentResult } from "../_shared.js";

export const DeleteWebhookSchema = AccountIdSchema.extend({
  webhook_id: z.number().int().describe("The numeric ID of the webhook"),
}).merge(ResponseFormatSchema).strict();
export type DeleteWebhookInput = z.infer<typeof DeleteWebhookSchema>;

export async function deleteWebhook(params: DeleteWebhookInput) {
  try {
    const { response, error } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/webhooks/{webhook_id}",
      { params: { path: { account_id: params.account_id, webhook_id: params.webhook_id } } }
    );
    if (error) return webhookApiError(response, error);
    return webhookNoContentResult(params.response_format);
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
