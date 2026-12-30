import { z } from "zod";
import { InlineFileSchema } from "../../schemas/upload.js";

export const AgentBotIdSchema = z.object({
  id: z.number().int().describe("The ID of the agent bot"),
});

export const AgentBotCreateUpdatePayloadSchema = z
  .object({
    name: z.string().optional().describe("The name of the agent bot"),
    description: z.string().optional().describe("The description of the agent bot"),
    outgoing_url: z.string().optional().describe("The webhook URL for the bot"),
    account_id: z.number().int().optional().describe("The account ID to associate the agent bot with"),
    avatar: InlineFileSchema.optional()
      .describe("Avatar bytes supplied inline as base64; local paths are not read"),
    avatar_url: z.string().optional().describe("URL of a JPEG or PNG avatar image"),
  })
  .strict();
