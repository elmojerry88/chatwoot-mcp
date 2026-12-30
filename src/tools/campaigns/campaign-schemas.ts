import { z } from "zod";

export const CampaignAudienceSchema = z
  .object({
    type: z.literal("Label").describe("Audience selection by label"),
    id: z.number().int().describe("ID of a label in this account"),
  })
  .strict();

export const CampaignTemplateParamsSchema = z
  .object({
    name: z.string().min(1).describe("Name of the approved template in the selected inbox"),
    language: z.string().min(1).describe("Language code matching the selected template"),
    namespace: z.string().optional(),
    category: z.string().optional(),
    processed_params: z
      .object({
        body: z.record(z.string(), z.string()).optional(),
        header: z.record(z.string(), z.unknown()).optional(),
        footer: z.record(z.string(), z.string()).optional(),
        buttons: z.array(z.record(z.string(), z.unknown())).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

export const CampaignTriggerRulesSchema = z.record(z.string(), z.unknown());

export const CampaignFieldsSchema = z
  .object({
    title: z.string().optional().describe("Campaign title"),
    description: z.string().nullable().optional().describe("Internal campaign description"),
    inbox_id: z.number().int().optional().describe("ID of an inbox in this account"),
    sender_id: z.number().int().nullable().optional().describe("ID of the campaign sender"),
    message: z.string().optional().describe("Campaign message content"),
    enabled: z.boolean().optional().describe("Whether an ongoing website campaign is enabled"),
    scheduled_at: z
      .string()
      .datetime({ offset: true })
      .optional()
      .describe("Scheduled time for a one-off campaign, as an ISO 8601 timestamp with timezone"),
    audience: z
      .array(CampaignAudienceSchema)
      .min(1)
      .optional()
      .describe("Audience label(s) for a one-off SMS or WhatsApp campaign"),
    trigger_rules: CampaignTriggerRulesSchema.optional().describe(
      "Website campaign trigger rules"
    ),
    trigger_only_during_business_hours: z
      .boolean()
      .optional()
      .describe("Restrict an ongoing website campaign to inbox business hours"),
    template_params: CampaignTemplateParamsSchema.optional(),
  })
  .strict();

export const CampaignCreateFieldsSchema = CampaignFieldsSchema.extend({
  title: z.string().describe("Campaign title"),
  inbox_id: z.number().int().describe("ID of an inbox in this account"),
  message: z.string().describe("Campaign message content"),
}).superRefine((campaign, context) => {
  const hasUrlTrigger =
    typeof campaign.trigger_rules?.url === "string" &&
    z.string().url().safeParse(campaign.trigger_rules.url).success;
  const hasAudience = campaign.audience !== undefined && campaign.audience.length > 0;

  if (!hasUrlTrigger && !hasAudience) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["audience"],
      message: "Provide website trigger_rules.url or at least one campaign audience label",
    });
  }
});
