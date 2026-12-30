import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormat } from "../../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { accountError, accountSuccess } from "../result.js";

export const UpdateAccountSchema = AccountIdSchema.extend({
  body_format: z.enum(["json", "form_urlencoded"]).optional()
    .describe("Request encoding documented by Chatwoot: JSON or form-urlencoded"),
  name: z.string().optional(),
  locale: z.string().optional(),
  domain: z.string().optional(),
  support_email: z.string().optional(),
  auto_resolve_after: z.number().int().min(10).max(1_439_856).nullable().optional(),
  auto_resolve_message: z.string().nullable().optional(),
  auto_resolve_ignore_waiting: z.boolean().nullable().optional(),
  industry: z.string().optional(),
  company_size: z.string().optional(),
  timezone: z.string().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export type UpdateAccountInput = z.infer<typeof UpdateAccountSchema>;

export async function updateAccount(params: UpdateAccountInput) {
  try {
    const { account_id, response_format, body_format, ...body } = params;
    const requestOptions = body_format === "form_urlencoded"
      ? {
          params: { path: { account_id } },
          body: new URLSearchParams(
            Object.entries(body)
              .filter((entry): entry is [string, string | number | boolean | null] => entry[1] !== undefined)
              .map(([key, value]) => [key, value === null ? "" : String(value)] as [string, string])
          ) as unknown as paths["/api/v1/accounts/{account_id}"]["patch"]["requestBody"]["content"]["application/json"],
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          bodySerializer: (value: unknown) => value instanceof URLSearchParams ? value.toString() : JSON.stringify(value),
        }
      : {
          params: { path: { account_id } },
          body: body as paths["/api/v1/accounts/{account_id}"]["patch"]["requestBody"]["content"]["application/json"],
        };
    const { data, error, response } = await getClient().PATCH(
      "/api/v1/accounts/{account_id}",
      requestOptions
    );
    if (error || data === undefined || data === null) {
      return accountError(error ?? new Error("Chatwoot returned no account data."), response);
    }
    return accountSuccess(
      "Account updated",
      data,
      response_format ?? ResponseFormat.MARKDOWN
    );
  } catch (error) {
    return accountError(error);
  }
}
