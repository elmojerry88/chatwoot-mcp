import { z } from "zod";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { platformUserApiError, platformUserResult } from "../_shared.js";

export const GetDetailsOfAUserSchema = z.object({
  id: z.number().int().describe("The numeric ID of the user on the platform"),
}).merge(ResponseFormatSchema).strict();
export type GetDetailsOfAUserInput = z.infer<typeof GetDetailsOfAUserSchema>;

export async function getDetailsOfAUser(params: GetDetailsOfAUserInput) {
  try {
    const { data, error, response } = await getPlatformApiClient().GET(
      "/platform/api/v1/users/{id}",
      { params: { path: { id: params.id } } }
    );
    if (error) return platformUserApiError(response, error);
    return platformUserResult(data, params.response_format, "Platform user details returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
