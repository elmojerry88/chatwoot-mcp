import type { components } from "../../../chatwoot-types.js";
import { getClient } from "../../../services/chatwoot-client.js";
import {
  helpCenterException,
  helpCenterFailure,
  helpCenterSuccess,
} from "../helpers.js";
import { UpdatePortalToAccountSchema } from "../schemas.js";
import type { z } from "zod";

export { UpdatePortalToAccountSchema } from "../schemas.js";
export type UpdatePortalToAccountInput = z.infer<typeof UpdatePortalToAccountSchema>;

export async function updatePortalToAccount(params: UpdatePortalToAccountInput) {
  try {
    const { account_id, portal_slug, response_format, ...body } = params;
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}",
      {
        params: { path: { account_id, portal_slug } },
        // The payload's open config object is narrowed by the generated type.
        body: body as unknown as components["schemas"]["portal_create_update_payload"],
      }
    );
    if (error || !data) return helpCenterFailure(error, response);
    return helpCenterSuccess(
      `Portal ${portal_slug} updated`,
      data,
      response_format
    );
  } catch (error) {
    return helpCenterException(error);
  }
}
