import type { components } from "../../../chatwoot-types.js";
import { getClient } from "../../../services/chatwoot-client.js";
import {
  helpCenterException,
  helpCenterFailure,
  helpCenterSuccess,
} from "../helpers.js";
import { AddNewArticleToAccountSchema } from "../schemas.js";
import type { z } from "zod";

export { AddNewArticleToAccountSchema } from "../schemas.js";
export type AddNewArticleToAccountInput = z.infer<typeof AddNewArticleToAccountSchema>;

export async function addNewArticleToAccount(params: AddNewArticleToAccountInput) {
  try {
    const { account_id, portal_slug, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}/articles",
      {
        params: { path: { account_id, portal_slug } },
        // The payload's open meta object is narrowed by the generated type.
        body: body as unknown as components["schemas"]["article_create_update_payload"],
      }
    );
    if (error || !data) return helpCenterFailure(error, response);
    return helpCenterSuccess(
      `Article created in portal ${portal_slug}`,
      data,
      response_format
    );
  } catch (error) {
    return helpCenterException(error);
  }
}
