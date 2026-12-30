import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { integrationError, integrationSuccess } from "../result.js";

export const CreateIntegrationHookSchema = AccountIdSchema.extend({
  app_id: z.number().int().optional(),
  inbox_id: z.number().int().optional(),
  status: z.number().int().optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type CreateIntegrationHookInput = z.infer<typeof CreateIntegrationHookSchema>;

export async function createIntegrationHook(params: CreateIntegrationHookInput) {
  try {
    const { account_id, response_format, ...body } = params;
    // OpenAPI declares settings as an object without additionalProperties.
    const requestBody = body as unknown as paths["/api/v1/accounts/{account_id}/integrations/hooks"]["post"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/integrations/hooks",
      { params: { path: { account_id } }, body: requestBody }
    );
    if (error || data === undefined || data === null) {
      return integrationError(
        error ?? new Error("Chatwoot returned no integration hook data."),
        response
      );
    }
    return integrationSuccess(
      "Integration hook created",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return integrationError(error);
  }
}
