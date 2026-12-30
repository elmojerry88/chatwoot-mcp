import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../../schemas/common.js";

export const DeleteAnAccountUserSchema = AccountIdSchema
  .merge(ResponseFormatSchema)
  .strict();
export type DeleteAnAccountUserInput = z.infer<typeof DeleteAnAccountUserSchema>;

export async function deleteAnAccountUser(params: DeleteAnAccountUserInput) {
  void params;
  return {
    content: [{
      type: "text" as const,
      text: "Error: This delete operation is blocked because the API contract does not identify which account user would be removed.",
    }],
    isError: true,
  };
}
