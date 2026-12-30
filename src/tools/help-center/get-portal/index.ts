import { getClient } from "../../../services/chatwoot-client.js";
import {
  helpCenterException,
  helpCenterFailure,
  helpCenterSuccess,
} from "../helpers.js";
import { GetPortalSchema } from "../schemas.js";
import type { z } from "zod";

export { GetPortalSchema } from "../schemas.js";
export type GetPortalInput = z.infer<typeof GetPortalSchema>;

export async function getPortal(params: GetPortalInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/portals",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error || !data) return helpCenterFailure(error, response);
    return helpCenterSuccess("Help center portals", data, params.response_format);
  } catch (error) {
    return helpCenterException(error);
  }
}
