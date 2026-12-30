import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { UserPayloadSchema } from "../create-a-user/index.js";
import { platformUserApiError, platformUserResult } from "../_shared.js";

export const UpdateAUserSchema = z.object({
  id: z.number().int().describe("The numeric ID of the user on the platform"),
})
  .merge(UserPayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateAUserInput = z.infer<typeof UpdateAUserSchema>;

export async function updateAUser(params: UpdateAUserInput) {
  try {
    const { id, response_format, ...body } = params;
    const { data, error, response } = await getPlatformApiClient().PATCH(
      "/platform/api/v1/users/{id}",
      {
        params: { path: { id } },
        // The OpenAPI generator treats this documented free-form object as empty.
        body: body as paths["/platform/api/v1/users/{id}"]["patch"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return platformUserApiError(response, error);
    return platformUserResult(data, response_format, "Platform user updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
