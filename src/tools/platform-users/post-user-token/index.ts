import { z } from "zod";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { platformUserApiError, platformUserResult } from "../_shared.js";

export const PostUserTokenSchema = z.object({
  id: z.number().int().describe("The numeric ID of the user on the platform"),
}).merge(ResponseFormatSchema).strict();
export type PostUserTokenInput = z.infer<typeof PostUserTokenSchema>;

export async function postUserToken(params: PostUserTokenInput) {
  try {
    const { data, error, response } = await getPlatformApiClient().POST(
      "/platform/api/v1/users/{id}/token",
      { params: { path: { id: params.id } } }
    );
    if (error) return platformUserApiError(response, error);
    return platformUserResult(data, params.response_format, "Platform user token response returned with token fields sanitized.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
