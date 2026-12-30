import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { AutomationRuleIdSchema, automationRuleApiError, automationRuleResult } from "../_shared.js";
import { AutomationRulePayloadSchema } from "../add-new-automation-rule-to-account/index.js";

export const UpdateAutomationRuleInAccountSchema = AccountIdSchema.extend({
  id: AutomationRuleIdSchema,
})
  .merge(AutomationRulePayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateAutomationRuleInAccountInput = z.infer<typeof UpdateAutomationRuleInAccountSchema>;

export async function updateAutomationRuleInAccount(params: UpdateAutomationRuleInAccountInput) {
  try {
    const { account_id, id, response_format, ...body } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/automation_rules/{id}",
      {
        params: { path: { account_id, id } },
        // OpenAPI describes action and condition items as free-form objects.
        body: body as paths["/api/v1/accounts/{account_id}/automation_rules/{id}"]["patch"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return automationRuleApiError(response, error);
    return automationRuleResult(data, response_format, "Automation rule updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
