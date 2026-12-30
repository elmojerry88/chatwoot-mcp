import { z } from "zod";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { platformUserApiError, platformUserResult } from "../_shared.js";

export const GetSsoUrlOfAUserSchema = z.object({
  id: z.number().int().describe("The numeric ID of the user on the platform"),
}).merge(ResponseFormatSchema).strict();
export type GetSsoUrlOfAUserInput = z.infer<typeof GetSsoUrlOfAUserSchema>;

export async function getSsoUrlOfAUser(params: GetSsoUrlOfAUserInput) {
  try {
    const { data, error, response } = await getPlatformApiClient().GET(
      "/platform/api/v1/users/{id}/login",
      { params: { path: { id: params.id } } }
    );
    if (error) return platformUserApiError(response, error);
    return platformUserResult(data, params.response_format, "Platform user SSO URL returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
