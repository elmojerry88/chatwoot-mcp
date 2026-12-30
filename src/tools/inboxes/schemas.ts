import { z } from "zod";
import { AccountIdSchema, ResponseFormatSchema } from "../../schemas/common.js";

const PositiveInboxIdSchema = z.number().describe("The numeric ID of the inbox");
const ContactAccountSchema = AccountIdSchema.merge(ResponseFormatSchema);

const SurveyRulesSchema = z
  .object({
    operator: z.string().optional(),
    values: z.array(z.string()).optional(),
  })
  .strict();

const CsatConfigSchema = z
  .object({
    response_window_days: z.number().int().min(1).optional(),
    display_type: z.enum(["emoji", "star"]).optional(),
    message: z.string().optional(),
    button_text: z.string().optional(),
    language: z.string().optional(),
    survey_rules: SurveyRulesSchema.optional(),
  })
  .strict();

const InboxSettingsSchema = {
  name: z.string().optional(),
  avatar: z.string().optional().describe("Image file data as represented by the API's binary string field"),
  greeting_enabled: z.boolean().optional(),
  greeting_message: z.string().optional(),
  enable_email_collect: z.boolean().optional(),
  csat_survey_enabled: z.boolean().optional(),
  csat_config: CsatConfigSchema.optional(),
  enable_auto_assignment: z.boolean().optional(),
  working_hours_enabled: z.boolean().optional(),
  out_of_office_message: z.string().optional(),
  timezone: z.string().optional(),
  allow_messages_after_resolved: z.boolean().optional(),
  lock_to_single_conversation: z.boolean().optional(),
  portal_id: z.number().int().optional(),
  sender_name_type: z.enum(["friendly", "professional"]).optional(),
  business_name: z.string().optional(),
};

const WebWidgetChannelSchema = z
  .object({
    type: z.literal("web_widget"),
    website_url: z.string(),
    welcome_title: z.string().optional(),
    welcome_tagline: z.string().optional(),
    widget_color: z.string().optional(),
    reply_time: z.enum(["in_a_few_minutes", "in_a_few_hours", "in_a_day"]).optional(),
    pre_chat_form_enabled: z.boolean().optional(),
    pre_chat_form_options: z.record(z.unknown()).optional(),
    continuity_via_email: z.boolean().optional(),
    hmac_mandatory: z.boolean().optional(),
    allowed_domains: z.string().optional(),
    selected_feature_flags: z
      .array(
        z.enum([
          "attachments",
          "emoji_picker",
          "end_conversation",
          "use_inbox_avatar_for_bot",
          "allow_mobile_webview",
        ])
      )
      .optional(),
  })
  .strict();

const ApiChannelSchema = z
  .object({
    type: z.literal("api"),
    webhook_url: z.string().optional(),
    hmac_mandatory: z.boolean().optional(),
    additional_attributes: z.record(z.unknown()).optional(),
  })
  .strict();

const EmailChannelSchema = z
  .object({
    type: z.literal("email"),
    email: z.string(),
    imap_enabled: z.boolean().optional(),
    imap_login: z.string().optional(),
    imap_password: z.string().optional(),
    imap_address: z.string().optional(),
    imap_port: z.number().int().optional(),
    imap_enable_ssl: z.boolean().optional(),
    imap_authentication: z.string().optional(),
    smtp_enabled: z.boolean().optional(),
    smtp_login: z.string().optional(),
    smtp_password: z.string().optional(),
    smtp_address: z.string().optional(),
    smtp_port: z.number().int().optional(),
    smtp_domain: z.string().optional(),
    smtp_enable_starttls_auto: z.boolean().optional(),
    smtp_enable_ssl_tls: z.boolean().optional(),
    smtp_openssl_verify_mode: z.string().optional(),
    smtp_authentication: z.string().optional(),
    provider: z.string().optional(),
    verified_for_sending: z.boolean().optional(),
  })
  .strict();

const LineChannelSchema = z
  .object({
    type: z.literal("line"),
    line_channel_id: z.string(),
    line_channel_secret: z.string(),
    line_channel_token: z.string(),
  })
  .strict();

const TelegramChannelSchema = z
  .object({
    type: z.literal("telegram"),
    bot_token: z.string(),
  })
  .strict();

const WhatsappCloudChannelSchema = z
  .object({
    type: z.literal("whatsapp"),
    phone_number: z.string(),
    provider: z.literal("whatsapp_cloud"),
    provider_config: z
      .object({
        api_key: z.string(),
        phone_number_id: z.string(),
        business_account_id: z.string(),
        app_secret: z.string(),
      })
      .strict(),
  })
  .strict();

const WhatsappLegacyChannelSchema = z
  .object({
    type: z.literal("whatsapp"),
    phone_number: z.string(),
    provider: z.literal("default").optional(),
    provider_config: z.object({ api_key: z.string() }).strict(),
  })
  .strict();

const SmsChannelSchema = z
  .object({
    type: z.literal("sms"),
    phone_number: z.string(),
    provider_config: z
      .object({
        account_id: z.string().min(1),
        application_id: z.string().min(1),
        client_id: z.string().min(1),
        client_secret: z.string().min(1),
      })
      .strict(),
  })
  .strict();

export const CreateInboxChannelSchema = z.union([
  WebWidgetChannelSchema,
  ApiChannelSchema,
  EmailChannelSchema,
  LineChannelSchema,
  TelegramChannelSchema,
  WhatsappCloudChannelSchema,
  WhatsappLegacyChannelSchema,
  SmsChannelSchema,
]);

export const CreateInboxBodySchema = z
  .object({
    ...InboxSettingsSchema,
    csat_config: CsatConfigSchema.optional(),
    channel: CreateInboxChannelSchema.optional(),
  })
  .strict();

export const UpdateInboxBodySchema = z
  .object({
    ...InboxSettingsSchema,
    csat_config: CsatConfigSchema.optional(),
    branded_email_layout: z.string().max(262144).nullable().optional(),
    channel: z.record(z.unknown()).optional(),
  })
  .strict();

export const GetAccountBrandedEmailLayoutSchema = ContactAccountSchema.strict();
export const UpdateAccountBrandedEmailLayoutSchema = AccountIdSchema.extend({
  branded_email_layout: z.string().max(262144).nullable().optional(),
})
  .merge(ResponseFormatSchema)
  .strict();

export const ListInboxesSchema = ContactAccountSchema.strict();
export const CreateInboxSchema = AccountIdSchema.merge(CreateInboxBodySchema)
  .merge(ResponseFormatSchema)
  .strict();
export const GetInboxSchema = ContactAccountSchema.extend({ id: PositiveInboxIdSchema }).strict();
export const UpdateInboxSchema = AccountIdSchema.extend({
  id: PositiveInboxIdSchema,
})
  .merge(UpdateInboxBodySchema)
  .merge(ResponseFormatSchema)
  .strict();

export const ListWhatsappMessageTemplatesSchema = ContactAccountSchema.extend({
  id: PositiveInboxIdSchema,
  name: z.string().optional().describe("Optional template name filter"),
}).strict();

export const GetInboxAgentBotSchema = GetInboxSchema;
export const UpdateInboxAgentBotSchema = AccountIdSchema.extend({
  id: PositiveInboxIdSchema,
  agent_bot: z.number().describe("The ID of the agent bot to assign"),
})
  .merge(ResponseFormatSchema)
  .strict();

export const GetInboxMembersSchema = ContactAccountSchema.extend({
  inbox_id: z.number().int().positive().describe("The numeric ID of the inbox"),
}).strict();

export const AddNewAgentToInboxSchema = AccountIdSchema.extend({
  inbox_id: z.number().int().describe("The numeric ID of the inbox"),
  user_ids: z.array(z.number().int()).describe("IDs of users to add to the inbox"),
})
  .merge(ResponseFormatSchema)
  .strict();

export const UpdateAgentsInInboxSchema = AccountIdSchema.extend({
  inbox_id: z.string().describe("The inbox ID as a string, as required by the API contract"),
  user_ids: z.array(z.number().int()).describe("IDs of users to assign to the inbox"),
})
  .merge(ResponseFormatSchema)
  .strict();

export const DeleteAgentInInboxSchema = AccountIdSchema.extend({
  inbox_id: z.string().describe("The inbox ID as a string, as required by the API contract"),
  user_ids: z.array(z.number().int()).describe("IDs of users to remove from the inbox"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type CreateInboxBody = z.infer<typeof CreateInboxBodySchema>;
export type UpdateInboxBody = z.infer<typeof UpdateInboxBodySchema>;
