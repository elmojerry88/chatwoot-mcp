import type { components } from "../../../chatwoot-types.js";
import { getClient } from "../../../services/chatwoot-client.js";
import {
  helpCenterException,
  helpCenterFailure,
  helpCenterSuccess,
} from "../helpers.js";
import { AddNewPortalToAccountSchema } from "../schemas.js";
import type { z } from "zod";

export { AddNewPortalToAccountSchema } from "../schemas.js";
export type AddNewPortalToAccountInput = z.infer<typeof AddNewPortalToAccountSchema>;

export async function addNewPortalToAccount(params: AddNewPortalToAccountInput) {
  try {
    const { account_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/portals",
      {
        params: { path: { account_id } },
        // The payload's open config object is narrowed by the generated type.
        body: body as unknown as components["schemas"]["portal_create_update_payload"],
      }
    );
    if (error || !data) return helpCenterFailure(error, response);
    return helpCenterSuccess("Help center portal created", data, response_format);
  } catch (error) {
    return helpCenterException(error);
  }
}
