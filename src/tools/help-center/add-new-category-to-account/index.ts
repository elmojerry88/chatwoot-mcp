import { getClient } from "../../../services/chatwoot-client.js";
import {
  helpCenterException,
  helpCenterFailure,
  helpCenterSuccess,
} from "../helpers.js";
import { AddNewCategoryToAccountSchema } from "../schemas.js";
import type { z } from "zod";

export { AddNewCategoryToAccountSchema } from "../schemas.js";
export type AddNewCategoryToAccountInput = z.infer<typeof AddNewCategoryToAccountSchema>;

export async function addNewCategoryToAccount(params: AddNewCategoryToAccountInput) {
  try {
    const { account_id, portal_slug, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}/categories",
      {
        params: { path: { account_id, portal_slug } },
        body,
      }
    );
    if (error || !data) return helpCenterFailure(error, response);
    return helpCenterSuccess(
      `Category created in portal ${portal_slug}`,
      data,
      response_format
    );
  } catch (error) {
    return helpCenterException(error);
  }
}
