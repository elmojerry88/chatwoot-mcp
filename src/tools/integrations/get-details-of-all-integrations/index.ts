import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { integrationError, integrationSuccess } from "../result.js";

export const ListIntegrationAppsSchema = AccountIdSchema.merge(ResponseFormatSchema).strict();
export type ListIntegrationAppsInput = z.infer<typeof ListIntegrationAppsSchema>;

export async function listIntegrationApps(params: ListIntegrationAppsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/integrations/apps",
      { params: { path: { account_id: params.account_id } } }
    );
    if (error || data === undefined || data === null) {
      return integrationError(
        error ?? new Error("Chatwoot returned no integration data."),
        response
      );
    }
    return integrationSuccess(
      "Integrations",
      data,
      params.response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return integrationError(error);
  }
}
