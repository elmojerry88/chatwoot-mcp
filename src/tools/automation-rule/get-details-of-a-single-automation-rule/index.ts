import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { AutomationRuleIdSchema, automationRuleApiError, automationRuleResult } from "../_shared.js";

export const GetDetailsOfASingleAutomationRuleSchema = AccountIdSchema.extend({
  id: AutomationRuleIdSchema,
}).merge(ResponseFormatSchema).strict();
export type GetDetailsOfASingleAutomationRuleInput = z.infer<typeof GetDetailsOfASingleAutomationRuleSchema>;

export async function getDetailsOfASingleAutomationRule(params: GetDetailsOfASingleAutomationRuleInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/automation_rules/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return automationRuleApiError(response, error);
    return automationRuleResult(data, params.response_format, "Automation rule details returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
