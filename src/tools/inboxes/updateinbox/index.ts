import type { components } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure } from "../helpers.js";
import { UpdateInboxSchema } from "../schemas.js";
import type { z } from "zod";

export { UpdateInboxSchema } from "../schemas.js";
export type UpdateInboxInput = z.infer<typeof UpdateInboxSchema>;

export async function updateInbox(params: UpdateInboxInput) {
  try {
    const { account_id, id, response_format, ...body } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/inboxes/{id}",
      {
        params: { path: { account_id, id } },
        // Keep the generated OpenAPI types at this boundary; see createInbox for the
        // open-object shape correction documented by the official schema.
        body: body as unknown as components["schemas"]["inbox_update_payload"],
      }
    );
    if (error || !data) return inboxFailure(error, response);
    const text =
      response_format === ResponseFormat.JSON
        ? JSON.stringify(data, null, 2)
        : `Inbox #${params.id} updated successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return inboxException(error);
  }
}
