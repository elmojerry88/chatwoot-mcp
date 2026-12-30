import { z } from "zod";

export const ClientMessagePathSchema = z.object({
  inbox_identifier: z.string().describe("The identifier obtained from the API inbox channel"),
  contact_identifier: z.string().describe("The contact source ID obtained when the contact was created"),
  conversation_id: z.number().int().describe("The numeric ID of the conversation"),
  identifier_hash: z
    .string()
    .optional()
    .describe("HMAC-SHA256 of the contact identifier when the inbox requires identity validation"),
});

export const PublicMessageCreatePayloadSchema = z
  .object({
    content: z.string().optional().describe("Content for the message"),
    echo_id: z.string().optional().describe("Temporary identifier echoed back via websockets"),
  })
  .strict();

export const PublicMessageSubmittedValuesSchema = z
  .object({
    name: z.string().optional().describe("The name of the submitted value"),
    title: z.string().optional().describe("The title of the submitted value"),
    value: z.string().optional().describe("The submitted value"),
    csat_survey_response: z
      .object({
        feedback_message: z.string().optional().describe("Feedback text for the CSAT response"),
        rating: z.number().int().optional().describe("The CSAT rating"),
      })
      .strict()
      .optional(),
  })
  .strict();
