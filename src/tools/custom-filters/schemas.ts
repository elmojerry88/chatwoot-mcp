import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../schemas/common.js";

export const CustomFilterTypeSchema = z.enum(["conversation", "contact", "report"]);

export const CustomFilterBodySchema = z
  .object({
    name: z.string().optional().describe("The name of the custom filter"),
    type: CustomFilterTypeSchema.optional().describe("The custom filter category"),
    query: z
      .record(z.unknown())
      .optional()
      .describe("The arbitrary query object saved with the custom filter"),
  })
  .strict();

export const ListAllFiltersSchema = AccountIdSchema.extend({
  filter_type: CustomFilterTypeSchema.optional().describe("The type of custom filter"),
})
  .merge(ResponseFormatSchema)
  .strict();

export const CreateCustomFilterSchema = AccountIdSchema.extend({
  filter_type: CustomFilterTypeSchema.optional().describe("The type of custom filter"),
})
  .merge(CustomFilterBodySchema)
  .merge(ResponseFormatSchema)
  .strict();

export const GetCustomFilterDetailsSchema = AccountIdSchema.extend({
  custom_filter_id: z.number().int().describe("The numeric ID of the custom filter"),
})
  .merge(ResponseFormatSchema)
  .strict();

export const UpdateCustomFilterSchema = GetCustomFilterDetailsSchema.merge(
  CustomFilterBodySchema
).strict();

export const DeleteCustomFilterSchema = AccountIdSchema.extend({
  custom_filter_id: z.number().int().describe("The numeric ID of the custom filter"),
})
  .merge(ResponseFormatSchema)
  .strict();
