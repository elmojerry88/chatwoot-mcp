import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure, inboxSuccess } from "../helpers.js";
import { ListWhatsappMessageTemplatesSchema } from "../schemas.js";
import type { z } from "zod";

export { ListWhatsappMessageTemplatesSchema } from "../schemas.js";
export type ListWhatsappMessageTemplatesInput = z.infer<
  typeof ListWhatsappMessageTemplatesSchema
>;

export async function listWhatsappMessageTemplates(
  params: ListWhatsappMessageTemplatesInput
) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/inboxes/{id}/message_templates",
      {
        params: {
          path: { account_id: params.account_id, id: params.id },
          ...(params.name === undefined ? {} : { query: { name: params.name } }),
        },
      }
    );
    if (error || !data) return inboxFailure(error, response);
    return inboxSuccess(`WhatsApp templates for inbox #${params.id}`, data, params.response_format);
  } catch (error) {
    return inboxException(error);
  }
}
