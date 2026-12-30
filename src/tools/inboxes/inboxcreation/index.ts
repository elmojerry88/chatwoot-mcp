import type { components } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { inboxException, inboxFailure } from "../helpers.js";
import { CreateInboxSchema } from "../schemas.js";
import type { z } from "zod";

export { CreateInboxSchema } from "../schemas.js";
export type CreateInboxInput = z.infer<typeof CreateInboxSchema>;

export async function createInbox(params: CreateInboxInput) {
  try {
    const { account_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/inboxes",
      {
        params: { path: { account_id } },
        // Open object fields in the Swagger schema are narrowed to Record<string, never>
        // by openapi-typescript, while this Zod schema validates their actual JSON fields.
        body: body as unknown as components["schemas"]["inbox_create_payload"],
      }
    );
    if (error || !data) return inboxFailure(error, response);
    const text =
      response_format === ResponseFormat.JSON
        ? JSON.stringify(data, null, 2)
        : `Inbox #${data.id ?? "created"} created successfully.`;
    return { content: [{ type: "text" as const, text }], structuredContent: data };
  } catch (error) {
    return inboxException(error);
  }
}
