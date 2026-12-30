import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { TeamIdSchema, formatTeamResult, teamApiError } from "../_shared.js";
import { TeamCreateUpdatePayloadSchema } from "../create-a-team/index.js";

export const UpdateTeamSchema = AccountIdSchema.extend({ team_id: TeamIdSchema })
  .merge(TeamCreateUpdatePayloadSchema)
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateTeamInput = z.infer<typeof UpdateTeamSchema>;

export async function updateTeam(params: UpdateTeamInput) {
  try {
    const { account_id, team_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/teams/{team_id}",
      { params: { path: { account_id, team_id } }, body }
    );
    if (error) return teamApiError(response, error);
    return formatTeamResult(data, response_format, "Team updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
