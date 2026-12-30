import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { webhookApiError, webhookResult } from "../_shared.js";

export const ListAllWebhooksSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type ListAllWebhooksInput = z.infer<typeof ListAllWebhooksSchema>;

export async function listAllWebhooks(params: ListAllWebhooksInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/webhooks",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error) return webhookApiError(response, error);
    return webhookResult(data, params.response_format, "Webhooks returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
