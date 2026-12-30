import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getPlatformApiClient } from "../../../services/chatwoot-client.js";
import { platformAccountError, platformAccountSuccess } from "../result.js";

const PlatformAccountPayloadSchema = z.object({
  name: z.string().optional(),
  locale: z.string().optional(),
  domain: z.string().optional(),
  support_email: z.string().optional(),
  status: z.enum(["active", "suspended"]).optional(),
  limits: z.record(z.string(), z.unknown()).optional(),
  custom_attributes: z.record(z.string(), z.unknown()).optional(),
});

export const UpdatePlatformAccountSchema = AccountIdSchema
  .extend(PlatformAccountPayloadSchema.shape)
  .merge(ResponseFormatSchema)
  .strict();

export type UpdatePlatformAccountInput = z.infer<typeof UpdatePlatformAccountSchema>;

export async function updatePlatformAccount(params: UpdatePlatformAccountInput) {
  try {
    const { account_id, response_format, ...body } = params;
    // Swagger documents arbitrary limit and custom attribute keys, while generated types use empty records.
    const requestBody = body as unknown as paths["/platform/api/v1/accounts/{account_id}"]["patch"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getPlatformApiClient().PATCH(
      "/platform/api/v1/accounts/{account_id}",
      { params: { path: { account_id } }, body: requestBody }
    );
    if (error || data === undefined || data === null) {
      return platformAccountError(
        error ?? new Error("Chatwoot returned no platform account data."),
        response
      );
    }
    return platformAccountSuccess(
      "Platform account updated",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return platformAccountError(error);
  }
}
