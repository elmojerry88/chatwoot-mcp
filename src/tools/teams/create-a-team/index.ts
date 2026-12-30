import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";
import { formatTeamResult, teamApiError } from "../_shared.js";

export const TeamCreateUpdatePayloadSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  allow_auto_assign: z.boolean().optional(),
  icon: z.string().optional(),
  icon_color: z.string().optional(),
}).strict();

export const CreateTeamSchema = AccountIdSchema.extend({
  name: TeamCreateUpdatePayloadSchema.shape.name,
  description: TeamCreateUpdatePayloadSchema.shape.description,
  allow_auto_assign: TeamCreateUpdatePayloadSchema.shape.allow_auto_assign,
  icon: TeamCreateUpdatePayloadSchema.shape.icon,
  icon_color: TeamCreateUpdatePayloadSchema.shape.icon_color,
}).merge(ResponseFormatSchema).strict();
export type CreateTeamInput = z.infer<typeof CreateTeamSchema>;

export async function createTeam(params: CreateTeamInput) {
  try {
    const { account_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/teams",
      { params: { path: { account_id } }, body }
    );
    if (error) return teamApiError(response, error);
    return formatTeamResult(data, response_format, "Team created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
