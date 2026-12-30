import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { platformUserApiError, platformUserResult } from "../_shared.js";

export const UserPayloadSchema = z.object({
  name: z.string().optional(),
  display_name: z.string().optional(),
  email: z.string().optional(),
  password: z.string().optional(),
  custom_attributes: z.record(z.string(), z.unknown()).optional(),
}).strict();

export const CreateAUserSchema = UserPayloadSchema.merge(ResponseFormatSchema).strict();
export type CreateAUserInput = z.infer<typeof CreateAUserSchema>;

export async function createAUser(params: CreateAUserInput) {
  try {
    const { response_format, ...body } = params;
    const { data, error, response } = await getPlatformApiClient().POST(
      "/platform/api/v1/users",
      {
        // custom_attributes is documented as a free-form object.
        body: body as paths["/platform/api/v1/users"]["post"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return platformUserApiError(response, error);
    return platformUserResult(data, response_format, "Platform user created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
