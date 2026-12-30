import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { TeamIdSchema, formatTeamResult, teamApiError } from "../_shared.js";

export const AddAgentToTeamSchema = AccountIdSchema.extend({
  team_id: TeamIdSchema,
  user_ids: z.array(z.number().int()).describe("IDs of users to add to the team"),
}).merge(ResponseFormatSchema).strict();
export type AddAgentToTeamInput = z.infer<typeof AddAgentToTeamSchema>;

export async function addAgentToTeam(params: AddAgentToTeamInput) {
  try {
    const { account_id, team_id, user_ids, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/teams/{team_id}/team_members",
      { params: { path: { account_id, team_id } }, body: { user_ids } }
    );
    if (error) return teamApiError(response, error);
    return formatTeamResult(data, response_format, "Agent added to team successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
