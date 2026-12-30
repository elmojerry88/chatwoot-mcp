import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { TeamIdSchema, noContentTeamResult, teamApiError } from "../_shared.js";

export const RemoveAgentFromTeamSchema = AccountIdSchema.extend({
  team_id: TeamIdSchema,
  user_ids: z.array(z.number().int()).describe("IDs of users to remove from the team"),
}).merge(ResponseFormatSchema).strict();
export type RemoveAgentFromTeamInput = z.infer<typeof RemoveAgentFromTeamSchema>;

export async function removeAgentFromTeam(params: RemoveAgentFromTeamInput) {
  try {
    const { account_id, team_id, user_ids, response_format } = params;
    const { response, error } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/teams/{team_id}/team_members",
      { params: { path: { account_id, team_id } }, body: { user_ids } }
    );
    if (error) return teamApiError(response, error);
    return noContentTeamResult(response_format, "Agent removed from team successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
