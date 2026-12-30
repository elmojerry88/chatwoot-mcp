import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { TeamIdSchema, noContentTeamResult, teamApiError } from "../_shared.js";

export const DeleteTeamSchema = AccountIdSchema.extend({ team_id: TeamIdSchema })
  .merge(ResponseFormatSchema).strict();
export type DeleteTeamInput = z.infer<typeof DeleteTeamSchema>;

export async function deleteTeam(params: DeleteTeamInput) {
  try {
    const { response, error } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/teams/{team_id}",
      { params: { path: { account_id: params.account_id, team_id: params.team_id } } }
    );
    if (error) return teamApiError(response, error);
    return noContentTeamResult(params.response_format, "Team deleted successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
