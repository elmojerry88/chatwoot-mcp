import { getClient } from "../../../services/chatwoot-client.js";
import {
  helpCenterException,
  helpCenterFailure,
  helpCenterSuccess,
} from "../helpers.js";
import { GetPortalDetailsSchema } from "../schemas.js";
import type { z } from "zod";

export { GetPortalDetailsSchema } from "../schemas.js";
export type GetPortalDetailsInput = z.infer<typeof GetPortalDetailsSchema>;

export async function getPortalDetails(params: GetPortalDetailsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}",
      {
        params: {
          path: { account_id: params.account_id, portal_slug: params.portal_slug },
        },
      }
    );
    if (error || !data) return helpCenterFailure(error, response);
    return helpCenterSuccess(
      `Portal ${params.portal_slug}`,
      data,
      params.response_format
    );
  } catch (error) {
    return helpCenterException(error);
  }
}
