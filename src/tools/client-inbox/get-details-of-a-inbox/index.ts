import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";

export const GetDetailsOfAnInboxSchema = z
  .object({
    inbox_identifier: z
      .string()
      .min(1)
      .describe("The identifier obtained from the API inbox channel"),
  })
  .merge(ResponseFormatSchema)
  .strict();

export type GetDetailsOfAnInboxInput = z.infer<typeof GetDetailsOfAnInboxSchema>;

export async function getDetailsOfAnInbox(params: GetDetailsOfAnInboxInput) {
  try {
    const { data, error, response } = await getClientApiClient().GET(
      "/public/api/v1/inboxes/{inbox_identifier}",
      { params: { path: { inbox_identifier: params.inbox_identifier } } }
    );

    if (error || data === undefined || data === null) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ error, response }),
          },
        ],
      };
    }

    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(data, null, 2)
        : `# Inbox details\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;

    return {
      content: [{ type: "text" as const, text }],
      structuredContent: data,
    };
  } catch (error) {
    return {
      content: [{ type: "text" as const, text: handleApiError(error) }],
    };
  }
}
