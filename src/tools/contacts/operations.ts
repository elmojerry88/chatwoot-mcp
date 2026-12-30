/** Contact and contact export operations for the Chatwoot Application API. */

import { z } from "zod";
import type { paths } from "../../chatwoot-types.js";
import { CHARACTER_LIMIT, ResponseFormat } from "../../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../../schemas/common.js";
import { handleApiError } from "../../services/error-handler.js";
import { getClient } from "../../services/chatwoot-client.js";
import { createMultipartForm, InlineFileSchema } from "../../schemas/upload.js";

const ContactIdSchema = z.number().describe("ID of the contact");
const ExportIdSchema = z.number().int().describe("ID of the export");
const ContactSortSchema = z.enum([
  "name",
  "email",
  "phone_number",
  "last_activity_at",
  "-name",
  "-email",
  "-phone_number",
  "-last_activity_at",
]);

function resultContent(data: unknown, format: ResponseFormat, summary: string) {
  const structuredContent: Record<string, unknown> =
    data !== null && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : { data };
  const json = JSON.stringify(structuredContent, null, 2);
  const text =
    format === ResponseFormat.MARKDOWN
      ? `${summary}\n\n\`\`\`json\n${json}\n\`\`\``
      : json;
  const boundedText =
    text.length > CHARACTER_LIMIT
      ? `${text.slice(0, CHARACTER_LIMIT)}\n\n[Response truncated; structuredContent contains the full result.]`
      : text;

  return {
    content: [{ type: "text" as const, text: boundedText }],
    structuredContent,
  };
}

function apiError(response: Response, error: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: handleApiError({ response, error }),
      },
    ],
  };
}

function noBodySuccess(format: ResponseFormat, summary: string) {
  return resultContent({ success: true }, format, summary);
}

const ContactAttributesSchema = z.record(z.string(), z.unknown());
const ContactPayloadFields = {
  name: z.string().optional(),
  email: z.string().optional(),
  blocked: z.boolean().optional(),
  phone_number: z.string().optional(),
  avatar_url: z.string().optional(),
  avatar: InlineFileSchema.optional().describe("Avatar bytes supplied inline as base64; local paths are not read"),
  identifier: z.string().optional(),
  additional_attributes: ContactAttributesSchema.optional(),
  custom_attributes: ContactAttributesSchema.optional(),
};

export const ListContactsSchema = AccountIdSchema.extend({
  sort: ContactSortSchema.optional(),
  page: z.number().int().min(1).default(1),
})
  .merge(ResponseFormatSchema)
  .strict();
export type ListContactsInput = z.infer<typeof ListContactsSchema>;

export async function listContacts(params: ListContactsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/contacts",
      {
        params: {
          path: { account_id: params.account_id },
          query: { sort: params.sort, page: params.page },
        },
      }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Contacts returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const CreateContactSchema = AccountIdSchema.extend({
  inbox_id: z.number().positive().describe("ID of the inbox to which the contact belongs"),
  ...ContactPayloadFields,
})
  .merge(ResponseFormatSchema)
  .strict()
  .superRefine((value, context) => {
    if (value.avatar && value.avatar_url) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: "Provide avatar bytes or avatar_url, not both", path: ["avatar"] });
    }
  });
export type CreateContactInput = z.infer<typeof CreateContactSchema>;

export async function createContact(params: CreateContactInput) {
  try {
    const { account_id, response_format, avatar, ...body } = params;
    const requestBody = avatar
      ? createMultipartForm(body, [{ fieldName: "avatar", file: avatar }])
      : body as paths["/api/v1/accounts/{account_id}/contacts"]["post"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/contacts",
      {
        params: { path: { account_id } },
        body: requestBody as paths["/api/v1/accounts/{account_id}/contacts"]["post"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return apiError(response, error);
    return resultContent(data, response_format, "Contact created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const GetContactDetailsSchema = AccountIdSchema.extend({
  id: ContactIdSchema,
})
  .merge(ResponseFormatSchema)
  .strict();
export type GetContactDetailsInput = z.infer<typeof GetContactDetailsSchema>;

export async function getContactDetails(params: GetContactDetailsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/contacts/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Contact details returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const UpdateContactSchema = AccountIdSchema.extend({
  id: ContactIdSchema,
  ...ContactPayloadFields,
})
  .merge(ResponseFormatSchema)
  .strict()
  .superRefine((value, context) => {
    if (value.avatar && value.avatar_url) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: "Provide avatar bytes or avatar_url, not both", path: ["avatar"] });
    }
  });
export type UpdateContactInput = z.infer<typeof UpdateContactSchema>;

export async function updateContact(params: UpdateContactInput) {
  try {
    const { account_id, id, response_format, avatar, ...body } = params;
    const requestBody = avatar
      ? createMultipartForm(body, [{ fieldName: "avatar", file: avatar }])
      : body as paths["/api/v1/accounts/{account_id}/contacts/{id}"]["put"]["requestBody"]["content"]["application/json"];
    const { data, error, response } = await getClient().PUT(
      "/api/v1/accounts/{account_id}/contacts/{id}",
      {
        params: { path: { account_id, id } },
        body: requestBody as paths["/api/v1/accounts/{account_id}/contacts/{id}"]["put"]["requestBody"]["content"]["application/json"],
      }
    );
    if (error) return apiError(response, error);
    return resultContent(data ?? { success: true }, response_format, "Contact updated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const DeleteContactSchema = AccountIdSchema.extend({
  id: ContactIdSchema,
}).merge(ResponseFormatSchema).strict();
export type DeleteContactInput = z.infer<typeof DeleteContactSchema>;

export async function deleteContact(params: DeleteContactInput) {
  try {
    const { response, error } = await getClient().DELETE(
      "/api/v1/accounts/{account_id}/contacts/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return noBodySuccess(params.response_format, "Contact deleted successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const ListContactConversationsSchema = AccountIdSchema.extend({
  id: ContactIdSchema,
}).merge(ResponseFormatSchema).strict();
export type ListContactConversationsInput = z.infer<typeof ListContactConversationsSchema>;

export async function listContactConversations(params: ListContactConversationsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/contacts/{id}/conversations",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Contact conversations returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const SearchContactsSchema = AccountIdSchema.extend({
  q: z.string().optional().describe("Search by contact name, identifier, email, or phone number"),
  sort: ContactSortSchema.optional(),
  page: z.number().int().min(1).default(1),
}).merge(ResponseFormatSchema).strict();
export type SearchContactsInput = z.infer<typeof SearchContactsSchema>;

export async function searchContacts(params: SearchContactsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/contacts/search",
      {
        params: {
          path: { account_id: params.account_id },
          query: { q: params.q, sort: params.sort, page: params.page },
        },
      }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Contact search completed successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

const ContactExportFilterSchema = z.object({
  attribute_key: z.string(),
  attribute_model: z.string().nullable().optional(),
  filter_operator: z.string(),
  query_operator: z.string().nullable().optional(),
  custom_attribute_type: z.string().nullable().optional(),
  values: z.array(z.union([z.string(), z.number(), z.boolean()])),
  timezone: z.string().optional(),
}).strict();
const ContactExportOptionsSchema = z.object({
  column_names: z.array(z.string()).default(["id", "name", "email", "phone_number", "labels"]),
  payload: z.array(ContactExportFilterSchema).optional(),
  label: z.string().optional(),
  scope_name: z.string().optional(),
}).strict();

export const ExportContactsSchema = AccountIdSchema.extend({
  options: ContactExportOptionsSchema.optional(),
}).merge(ResponseFormatSchema).strict();
export type ExportContactsInput = z.infer<typeof ExportContactsSchema>;

export async function exportContacts(params: ExportContactsInput) {
  try {
    const { account_id, options, response_format } = params;
    const client = getClient();
    const request = options
      ? client.POST("/api/v1/accounts/{account_id}/contacts/export", {
          params: { path: { account_id } },
          body: options,
        })
      : client.POST("/api/v1/accounts/{account_id}/contacts/export", {
          params: { path: { account_id } },
        });
    const { data, error, response } = await request;
    if (error) return apiError(response, error);
    if (!data && response.status >= 200 && response.status < 300) {
      return noBodySuccess(response_format, "Contact export queued successfully.");
    }
    return resultContent(data, response_format, "Contact export queued successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

const ContactFilterItemSchema = z.object({
  attribute_key: z.string().optional(),
  filter_operator: z.enum(["equal_to", "not_equal_to", "contains", "does_not_contain"]).optional(),
  values: z.array(z.string()).optional(),
  timezone: z.string().optional(),
  query_operator: z.enum(["AND", "OR"]).optional(),
}).strict();

export const FilterContactsSchema = AccountIdSchema.extend({
  page: z.number().optional(),
  payload: z.array(ContactFilterItemSchema).optional(),
}).merge(ResponseFormatSchema).strict();
export type FilterContactsInput = z.infer<typeof FilterContactsSchema>;

export async function filterContacts(params: FilterContactsInput) {
  try {
    const { account_id, page, payload, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/contacts/filter",
      { params: { path: { account_id }, query: { page } }, body: { payload } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, response_format, "Contact filters applied successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const CreateContactInboxSchema = AccountIdSchema.extend({
  id: ContactIdSchema,
  inbox_id: z.number(),
  source_id: z.string().optional(),
}).merge(ResponseFormatSchema).strict();
export type CreateContactInboxInput = z.infer<typeof CreateContactInboxSchema>;

export async function createContactInbox(params: CreateContactInboxInput) {
  try {
    const { account_id, id, inbox_id, source_id, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/contacts/{id}/contact_inboxes",
      { params: { path: { account_id, id } }, body: { inbox_id, source_id } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, response_format, "Contact inbox created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const GetContactableInboxesSchema = AccountIdSchema.extend({
  id: ContactIdSchema,
}).merge(ResponseFormatSchema).strict();
export type GetContactableInboxesInput = z.infer<typeof GetContactableInboxesSchema>;

export async function getContactableInboxes(params: GetContactableInboxesInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/contacts/{id}/contactable_inboxes",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Contactable inboxes returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

const ConversationExportFilterSchema = z.object({
  created_at: z.object({
    gte: z.string().datetime({ offset: false }).regex(/Z$/).optional(),
    lt: z.string().datetime({ offset: false }).regex(/Z$/).optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, "Provide gte or lt" ).optional(),
  inbox_ids: z.array(z.number().int().positive()).min(1).optional(),
  assignee_ids: z.array(z.union([z.number().int().positive(), z.literal("none")])).min(1).optional(),
  team_ids: z.array(z.union([z.number().int().positive(), z.literal("none")])).min(1).optional(),
  label_ids: z.array(z.union([z.number().int().positive(), z.literal("none")])).min(1).optional(),
  statuses: z.array(z.enum(["open", "resolved", "pending", "snoozed"])).min(1).optional(),
  priorities: z.array(z.enum(["urgent", "high", "medium", "low", "none"])).min(1).optional(),
}).strict();
export const ConversationExportOptionsSchema = z.object({
  data_type: z.literal("conversations"),
  columns: z.array(z.enum([
    "conversation_display_id", "created_at", "last_activity_at", "last_resolved_at", "inbox_name",
    "team_name", "assignee_name", "contact_name", "status", "priority", "labels", "contact_id",
    "channel", "contact_phone_number", "contact_email", "contact_country", "first_reply_at",
    "first_response_time_seconds", "resolution_time_seconds", "avg_next_response_time_seconds",
    "last_captain_handoff_at", "sla_policy_name", "sla_status",
  ])).min(1).optional(),
  include_message_history: z.boolean().default(false),
  filters: ConversationExportFilterSchema.optional(),
}).strict();
export const CreateContactExportOptionsSchema = z.union([
  ContactExportOptionsSchema.extend({ data_type: z.literal("contacts").optional() }).strict(),
  ConversationExportOptionsSchema,
]);

export const CreateContactExportSchema = AccountIdSchema.extend({
  options: CreateContactExportOptionsSchema.optional(),
}).merge(ResponseFormatSchema).strict();
export type CreateContactExportInput = z.infer<typeof CreateContactExportSchema>;

export async function createContactExport(params: CreateContactExportInput) {
  try {
    const { account_id, options, response_format } = params;
    const client = getClient();
    const request = options
      ? client.POST("/api/v1/accounts/{account_id}/data_exports", {
          params: { path: { account_id } },
          body: options,
        })
      : client.POST("/api/v1/accounts/{account_id}/data_exports", {
          params: { path: { account_id } },
        });
    const { data, error, response } = await request;
    if (error) return apiError(response, error);
    return resultContent(data, response_format, "Data export created successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const ListDataExportsSchema = AccountIdSchema.extend({
  status: z.literal("active").optional(),
  before_id: ExportIdSchema.optional(),
}).merge(ResponseFormatSchema).strict();
export type ListDataExportsInput = z.infer<typeof ListDataExportsSchema>;

export async function listDataExports(params: ListDataExportsInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/data_exports",
      {
        params: {
          path: { account_id: params.account_id },
          query: { status: params.status, before_id: params.before_id },
        },
      }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Data exports returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const PreviewConversationExportSchema = AccountIdSchema.extend({
  data_type: z.literal("conversations"),
  columns: ConversationExportOptionsSchema.shape.columns,
  include_message_history: z.boolean().default(false),
  filters: ConversationExportFilterSchema.optional(),
}).strict().merge(ResponseFormatSchema);
export type PreviewConversationExportInput = z.infer<typeof PreviewConversationExportSchema>;

export async function previewConversationExport(params: PreviewConversationExportInput) {
  try {
    const { account_id, response_format, ...body } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/data_exports/preview",
      { params: { path: { account_id } }, body }
    );
    if (error) return apiError(response, error);
    return resultContent(data, response_format, "Conversation export preview generated successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const GetDataExportSchema = AccountIdSchema.extend({
  id: ExportIdSchema,
}).merge(ResponseFormatSchema).strict();
export type GetDataExportInput = z.infer<typeof GetDataExportSchema>;

export async function getDataExport(params: GetDataExportInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/data_exports/{id}",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Data export returned successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const RetryDataExportSchema = GetDataExportSchema;
export type RetryDataExportInput = GetDataExportInput;

export async function retryDataExport(params: RetryDataExportInput) {
  try {
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/data_exports/{id}/retry",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Data export retry queued successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const RerunDataExportSchema = GetDataExportSchema;
export type RerunDataExportInput = GetDataExportInput;

export async function rerunDataExport(params: RerunDataExportInput) {
  try {
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/data_exports/{id}/rerun",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Data export rerun queued successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const DownloadDataExportSchema = GetDataExportSchema;
export type DownloadDataExportInput = GetDataExportInput;

export async function downloadDataExport(params: DownloadDataExportInput) {
  try {
    const { data, error, response } = await getClient().GET(
      "/api/v1/accounts/{account_id}/data_exports/{id}/download",
      { params: { path: { account_id: params.account_id, id: params.id } } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, params.response_format, "Authorized data export download link returned.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}

export const MergeContactsSchema = AccountIdSchema.extend({
  base_contact_id: z.number().int().describe("Contact ID that remains after the merge"),
  mergee_contact_id: z.number().int().describe("Contact ID merged into the base contact and deleted"),
}).merge(ResponseFormatSchema).strict();
export type MergeContactsInput = z.infer<typeof MergeContactsSchema>;

export async function mergeContacts(params: MergeContactsInput) {
  try {
    const { account_id, base_contact_id, mergee_contact_id, response_format } = params;
    const { data, error, response } = await getClient().POST(
      "/api/v1/accounts/{account_id}/actions/contact_merge",
      { params: { path: { account_id } }, body: { base_contact_id, mergee_contact_id } }
    );
    if (error) return apiError(response, error);
    return resultContent(data, response_format, "Contacts merged successfully.");
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
