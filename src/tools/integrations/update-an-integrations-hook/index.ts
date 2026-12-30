import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { integrationError, integrationSuccess } from "../result.js";

export const UpdateIntegrationHookSchema = AccountIdSchema.extend({
  hook_id: z.number().int().positive(),
  status: z.number().int().optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type UpdateIntegrationHookInput = z.infer<typeof UpdateIntegrationHookSchema>;

export async function updateIntegrationHook(params: UpdateIntegrationHookInput) {
  try {
    const { account_id, hook_id, response_format, ...body } = params;
    // OpenAPI declares settings as an object without additionalProperties.
    const requestBody = body as unknown as paths["/api/v1/accounts/{account_id}/integrations/hooks/{hook_id}"]["patch"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/integrations/hooks/{hook_id}",
      { params: { path: { account_id, hook_id } }, body: requestBody }
    );
    if (error || data === undefined || data === null) {
      return integrationError(
        error ?? new Error("Chatwoot returned no integration hook data."),
        response
      );
    }
    return integrationSuccess(
      "Integration hook updated",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return integrationError(error);
  }
}
