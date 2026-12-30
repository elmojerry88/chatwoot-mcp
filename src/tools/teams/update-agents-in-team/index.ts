import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { TeamIdSchema, formatTeamResult, teamApiError } from "../_shared.js";

export const UpdateTeamMembersSchema = AccountIdSchema.extend({
  team_id: TeamIdSchema,
  user_ids: z.array(z.number().int()).describe("IDs of users in the team"),
}).merge(ResponseFormatSchema).strict();
export type UpdateTeamMembersInput = z.infer<typeof UpdateTeamMembersSchema>;

export async function updateTeamMembers(params: UpdateTeamMembersInput) {
  try {
    const { account_id, team_id, user_ids, response_format } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/teams/{team_id}/team_members",
      { params: { path: { account_id, team_id } }, body: { user_ids } }
    );
    if (error) return teamApiError(response, error);
    return formatTeamResult(data, response_format, "Team members updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
