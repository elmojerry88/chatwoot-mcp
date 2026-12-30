import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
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

export const CreatePlatformAccountSchema = PlatformAccountPayloadSchema.merge(
  ResponseFormatSchema
)
  .strict();

export type CreatePlatformAccountInput = z.infer<typeof CreatePlatformAccountSchema>;

export async function createPlatformAccount(params: CreatePlatformAccountInput) {
  try {
    const { response_format, ...body } = params;
    // Swagger documents arbitrary limit and custom attribute keys, while generated types use empty records.
    const requestBody = body as unknown as paths["/platform/api/v1/accounts"]["post"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getPlatformApiClient().POST(
      "/platform/api/v1/accounts",
      { body: requestBody }
    );
    if (error || data === undefined || data === null) {
      return platformAccountError(
        error ?? new Error("Chatwoot returned no platform account data."),
        response
      );
    }
    return platformAccountSuccess(
      "Platform account created",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return platformAccountError(error);
  }
}
