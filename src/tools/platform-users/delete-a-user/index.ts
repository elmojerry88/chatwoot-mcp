import { z } from "zod";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { platformUserApiError, platformUserNoContentResult } from "../_shared.js";

export const DeleteAUserSchema = z.object({
  id: z.number().int().describe("The numeric ID of the user on the platform"),
}).merge(ResponseFormatSchema).strict();
export type DeleteAUserInput = z.infer<typeof DeleteAUserSchema>;

export async function deleteAUser(params: DeleteAUserInput) {
  try {
    const { response, error } = await getPlatformApiClient().DELETE(
      "/platform/api/v1/users/{id}",
      { params: { path: { id: params.id } } }
    );
    if (error) return platformUserApiError(response, error);
    return platformUserNoContentResult(params.response_format);
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
