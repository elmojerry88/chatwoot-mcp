import { z } from "zod";
import { AccountIdSchema, PaginationSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { automationRuleApiError, automationRuleResult } from "../_shared.js";

export const GetAccountAutomationRuleSchema = AccountIdSchema.merge(PaginationSchema)
  .merge(ResponseFormatSchema).strict();
export type GetAccountAutomationRuleInput = z.infer<typeof GetAccountAutomationRuleSchema>;

export async function getAccountAutomationRule(params: GetAccountAutomationRuleInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/automation_rules",
      {
        params: {
          path: { account_id: params.account_id },
          query: { page: params.page },
        },
      }
    );
    if (error) return automationRuleApiError(response, error);
    return automationRuleResult(data, params.response_format, "Automation rules returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
