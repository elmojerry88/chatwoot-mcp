import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../schemas/common.js";

export const GetAccountAuditLogsSchema = AccountIdSchema.extend({
  page: z.number().int().default(1).describe("Page number for pagination"),
  q: z
    .string()
    .optional()
    .describe("Filter entries by the name or email of the user who performed the action"),
  types: z
    .array(z.string())
    .optional()
    .describe("Filter entries by the type of the audited record"),
  since: z
    .number()
    .int()
    .optional()
    .describe("Only return entries created at or after this Unix timestamp"),
  until: z
    .number()
    .int()
    .optional()
    .describe("Only return entries created at or before this Unix timestamp"),
  sort: z.enum(["desc", "asc"]).default("desc").describe("Order entries by creation time"),
})
  .merge(ResponseFormatSchema)
  .strict();
