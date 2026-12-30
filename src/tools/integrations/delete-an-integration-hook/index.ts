import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { integrationError, integrationSuccess } from "../result.js";

export const DeleteIntegrationHookSchema = AccountIdSchema.extend({
  hook_id: z.number().int().positive(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type DeleteIntegrationHookInput = z.infer<typeof DeleteIntegrationHookSchema>;

export async function deleteIntegrationHook(params: DeleteIntegrationHookInput) {
  try {
    const { error, response } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/integrations/hooks/{hook_id}",
      { params: { path: { account_id: params.account_id, hook_id: params.hook_id } } }
    );
    if (error) return integrationError(error, response);
    return integrationSuccess(
      "Integration hook deleted",
      undefined,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return integrationError(error);
  }
}
