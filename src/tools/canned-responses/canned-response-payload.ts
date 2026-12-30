import { z } from "zod";

export const CannedResponsePayloadSchema = z
  .object({
    content: z.string().optional().describe("Message content for the canned response"),
    short_code: z.string().optional().describe("Short code used to access the canned response"),
    visibility: z
      .enum(["shared", "personal"])
      .optional()
      .describe("Whether the canned response is shared with the account or personal to the user"),
    files: z
      .array(z.string())
      .max(15)
      .optional()
      .describe("Signed IDs of uploaded files to attach; up to 15"),
  })
  .strict();

export type CannedResponsePayload = z.infer<typeof CannedResponsePayloadSchema>;
