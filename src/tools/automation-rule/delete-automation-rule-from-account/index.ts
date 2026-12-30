import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { AutomationRuleIdSchema, automationRuleApiError, automationRuleNoContent } from "../_shared.js";

export const DeleteAutomationRuleFromAccountSchema = AccountIdSchema.extend({
  id: AutomationRuleIdSchema,
}).merge(ResponseFormatSchema).strict();
export type DeleteAutomationRuleFromAccountInput = z.infer<typeof DeleteAutomationRuleFromAccountSchema>;

export async function deleteAutomationRuleFromAccount(params: DeleteAutomationRuleFromAccountInput) {
  try {
    const { response, error } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/automation_rules/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return automationRuleApiError(response, error);
    return automationRuleNoContent(params.response_format);
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
