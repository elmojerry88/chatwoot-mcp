import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { automationRuleApiError, automationRuleResult } from "../_shared.js";

export const AutomationRulePayloadSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  event_name: z.enum([
    "conversation_created",
    "conversation_updated",
    "conversation_resolved",
    "message_created",
  ]).optional(),
  active: z.boolean().optional(),
  actions: z.array(z.record(z.string(), z.unknown())).optional(),
  conditions: z.array(z.record(z.string(), z.unknown())).optional(),
}).strict();

export const AddNewAutomationRuleToAccountSchema = AccountIdSchema
  .merge(AutomationRulePayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type AddNewAutomationRuleToAccountInput = z.infer<typeof AddNewAutomationRuleToAccountSchema>;

export async function addNewAutomationRuleToAccount(params: AddNewAutomationRuleToAccountInput) {
  try {
    const { account_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/automation_rules",
      {
        params: { path: { account_id } },
        // OpenAPI describes action and condition items as free-form objects.
        body: body as paths["/api/v1/accounts/{account_id}/automation_rules"]["post"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return automationRuleApiError(response, error);
    return automationRuleResult(data, response_format, "Automation rule created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
