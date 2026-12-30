import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { TeamIdSchema, formatTeamResult, teamApiError } from "../_shared.js";

export const GetTeamSchema = AccountIdSchema.extend({ team_id: TeamIdSchema })
  .merge(ResponseFormatSchema).strict();
export type GetTeamInput = z.infer<typeof GetTeamSchema>;

export async function getTeam(params: GetTeamInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/teams/{team_id}",
      { params: { path: { account_id: params.account_id, team_id: params.team_id } } }
    );
    if (error) return teamApiError(response, error);
    return formatTeamResult(data, params.response_format, "Team details returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
