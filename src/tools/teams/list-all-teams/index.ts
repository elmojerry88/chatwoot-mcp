import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { formatTeamResult, teamApiError } from "../_shared.js";

export const ListTeamsSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type ListTeamsInput = z.infer<typeof ListTeamsSchema>;

export async function listTeams(params: ListTeamsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/teams",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error) return teamApiError(response, error);
    return formatTeamResult(data, params.response_format, "Teams returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
