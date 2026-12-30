import type { McpServer, ToolCallback } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult, ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { withMcpErrorFlag } from "./with-mcp-error-flag.js";
import { GetAccountDetailsSchema, UpdateAccountSchema, getAccountDetails, updateAccount } from "./account/operations.js";
import {
  CreateAnAccountAgentBotSchema,
  DeleteAnAccountAgentBotSchema,
  GetDetailsOfASingleAccountAgentBotSchema,
  ListAllAccountAgentBotsSchema,
  UpdateAnAccountAgentBotSchema,
  createAnAccountAgentBot,
  deleteAnAccountAgentBot,
  getDetailsOfASingleAccountAgentBot,
  listAllAccountAgentBots,
  updateAnAccountAgentBot,
} from "./account-agentbots/index.js";
import { GetAccountAuditLogsSchema, getAccountAuditLogs } from "./audit-logs/index.js";
import {
  AddNewAgentToAccountSchema,
  DeleteAgentFromAccountSchema,
  GetAccountAgentsSchema,
  UpdateAgentInAccountSchema,
  addNewAgentToAccount,
  deleteAgentFromAccount,
  getAccountAgents,
  updateAgentInAccount,
} from "./agents/operations.js";
import {
  AddNewAutomationRuleToAccountSchema,
  DeleteAutomationRuleFromAccountSchema,
  GetAccountAutomationRuleSchema,
  GetDetailsOfASingleAutomationRuleSchema,
  UpdateAutomationRuleInAccountSchema,
  addNewAutomationRuleToAccount,
  deleteAutomationRuleFromAccount,
  getAccountAutomationRule,
  getDetailsOfASingleAutomationRule,
  updateAutomationRuleInAccount,
} from "./automation-rule/index.js";
import {
  AddNewCannedResponseToAccountSchema,
  DeleteCannedResponseFromAccountSchema,
  GetAccountCannedResponseSchema,
  UpdateCannedResponseInAccountSchema,
  addNewCannedResponseToAccount,
  deleteCannedResponseFromAccount,
  getAccountCannedResponse,
  updateCannedResponseInAccount,
} from "./canned-responses/index.js";
import {
  CreateCampaignSchema,
  DeleteCampaignSchema,
  GetCampaignSchema,
  ListCampaignsSchema,
  UpdateCampaignSchema,
  createCampaign,
  deleteCampaign,
  getCampaign,
  listCampaigns,
  updateCampaign,
} from "./campaigns/index.js";
import {
  CreatePlatformAccountSchema,
  DeletePlatformAccountSchema,
  GetPlatformAccountSchema,
  UpdatePlatformAccountSchema,
  createPlatformAccount,
  deletePlatformAccount,
  getPlatformAccount,
  updatePlatformAccount,
} from "./platform-accounts/operations.js";
import {
  CreateAnAccountUserSchema,
  DeleteAnAccountUserSchema,
  ListAllAccountUsersSchema,
  createAnAccountUser,
  deleteAnAccountUser,
  listAllAccountUsers,
} from "./platform-account-users/index.js";
import {
  CreateAnAgentBotSchema,
  DeleteAnAgentBotSchema,
  GetDetailsOfASingleAgentBotSchema,
  ListAllAgentBotsSchema,
  UpdateAnAgentBotSchema,
  createAnAgentBot,
  deleteAnAgentBot,
  getDetailsOfASingleAgentBot,
  listAllAgentBots,
  updateAnAgentBot,
} from "./platform-agentbots/index.js";
import {
  CreateAUserSchema,
  DeleteAUserSchema,
  GetDetailsOfAUserSchema,
  GetSsoUrlOfAUserSchema,
  PostUserTokenSchema,
  UpdateAUserSchema,
  createAUser,
  deleteAUser,
  getDetailsOfAUser,
  getSsoUrlOfAUser,
  postUserToken,
  updateAUser,
} from "./platform-users/index.js";
import {
  AssignConversationSchema,
  assignConversation,
} from "./conversation-assignments/index.js";
import {
  DownloadConversationSummarySchema,
  GetAccountConversationMetricsSchema,
  GetAgentConversationMetricsSchema,
  GetAccountReportingEventsSchema,
  GetAgentSummaryReportSchema,
  GetChannelSummaryReportSchema,
  GetFirstResponseTimeDistributionSchema,
  GetInboxLabelMatrixSchema,
  GetInboxSummaryReportSchema,
  GetOutgoingMessagesCountSchema,
  GetTeamSummaryReportSchema,
  ListAllConversationStatisticsSchema,
  ListAllConversationStatisticsSummarySchema,
  downloadConversationSummary,
  getAccountConversationMetrics,
  getAgentConversationMetrics,
  getAccountReportingEvents,
  getAgentSummaryReport,
  getChannelSummaryReport,
  getFirstResponseTimeDistribution,
  getInboxLabelMatrix,
  getInboxSummaryReport,
  getOutgoingMessagesCount,
  getTeamSummaryReport,
  listAllConversationStatistics,
  listAllConversationStatisticsSummary,
} from "./reports/operations.js";
import {
  GetCsatSurveyPageSchema,
  getCsatSurveyPage,
} from "./special-csat-survey-page/index.js";
import {
  CreateAContactSchema,
  GetDetailsOfAContactSchema,
  UpdateAContactSchema,
  createAContact,
  getDetailsOfAContact,
  updateAContact,
} from "./client-contacts/index.js";
import {
  CreateClientConversationSchema,
  GetClientConversationSchema,
  ListClientContactConversationsSchema,
  ResolveClientConversationSchema,
  ToggleClientTypingStatusSchema,
  UpdateClientLastSeenSchema,
  createClientConversation,
  getClientConversation,
  listClientContactConversations,
  resolveClientConversation,
  toggleClientTypingStatus,
  updateClientLastSeen,
} from "./client-conversations/operations.js";
import {
  GetDetailsOfAnInboxSchema,
  getDetailsOfAnInbox,
} from "./client-inbox/index.js";
import {
  CreateClientMessageSchema,
  ListAllConversationMessagesSchema,
  UpdateClientMessageSchema,
  createClientMessage,
  listAllConversationMessages,
  updateClientMessage,
} from "./client-messages/index.js";
import {
  AddNewArticleToAccountSchema,
  AddNewCategoryToAccountSchema,
  AddNewPortalToAccountSchema,
  GetPortalDetailsSchema,
  GetPortalSchema,
  UpdatePortalToAccountSchema,
  addNewArticleToAccount,
  addNewCategoryToAccount,
  addNewPortalToAccount,
  getPortal,
  getPortalDetails,
  updatePortalToAccount,
} from "./help-center/index.js";
import {
  AddContactLabelsSchema,
  ListContactLabelsSchema,
  addContactLabels,
  listContactLabels,
} from "./contact-labels/index.js";
import {
  CreateContactSchema,
  CreateContactExportSchema,
  CreateContactInboxSchema,
  DeleteContactSchema,
  DownloadDataExportSchema,
  ExportContactsSchema,
  FilterContactsSchema,
  GetContactDetailsSchema,
  GetContactableInboxesSchema,
  GetDataExportSchema,
  ListContactConversationsSchema,
  ListContactsSchema,
  ListDataExportsSchema,
  MergeContactsSchema,
  PreviewConversationExportSchema,
  RetryDataExportSchema,
  RerunDataExportSchema,
  SearchContactsSchema,
  UpdateContactSchema,
  createContact,
  createContactExport,
  createContactInbox,
  deleteContact,
  downloadDataExport,
  exportContacts,
  filterContacts,
  getContactDetails,
  getContactableInboxes,
  getDataExport,
  listContactConversations,
  listContacts,
  listDataExports,
  mergeContacts,
  previewConversationExport,
  retryDataExport,
  rerunDataExport,
  searchContacts,
  updateContact,
} from "./contacts/index.js";
import {
  CreateCustomAttributeSchema,
  DeleteCustomAttributeSchema,
  GetCustomAttributeSchema,
  ListCustomAttributesSchema,
  UpdateCustomAttributeSchema,
  createCustomAttribute,
  deleteCustomAttribute,
  getCustomAttribute,
  listCustomAttributes,
  updateCustomAttribute,
} from "./custom-attributes/operations.js";
import {
  CreateCustomFilterSchema,
  DeleteCustomFilterSchema,
  GetCustomFilterDetailsSchema,
  ListAllFiltersSchema,
  UpdateCustomFilterSchema,
  createCustomFilter,
  deleteCustomFilter,
  getCustomFilterDetails,
  listAllFilters,
  updateCustomFilter,
} from "./custom-filters/index.js";
import {
  AddNewAgentToInboxSchema,
  CreateInboxSchema,
  DeleteAgentInInboxSchema,
  GetAccountBrandedEmailLayoutSchema,
  GetInboxAgentBotSchema,
  GetInboxMembersSchema,
  GetInboxSchema,
  ListInboxesSchema,
  ListWhatsappMessageTemplatesSchema,
  UpdateAccountBrandedEmailLayoutSchema,
  UpdateAgentsInInboxSchema,
  UpdateInboxAgentBotSchema,
  UpdateInboxSchema,
  addNewAgentToInbox,
  createInbox,
  deleteAgentInInbox,
  getAccountBrandedEmailLayout,
  getInbox,
  getInboxAgentBot,
  getInboxMembers,
  listInboxes,
  listWhatsappMessageTemplates,
  updateAccountBrandedEmailLayout,
  updateAgentsInInbox,
  updateInbox,
  updateInboxAgentBot,
} from "./inboxes/index.js";
import {
  AddConversationLabelsSchema,
  CreateConversationSchema,
  DestroyConversationCustomAttributesSchema,
  FilterConversationsSchema,
  GetConversationListMetadataSchema,
  GetConversationReportingEventsSchema,
  ListConversationLabelsSchema,
  ToggleConversationPrioritySchema,
  ToggleConversationStatusSchema,
  ToggleConversationTypingStatusSchema,
  UpdateConversationCustomAttributesSchema,
  UpdateConversationLastSeenSchema,
  UpdateConversationSchema,
  addConversationLabels,
  createConversation,
  destroyConversationCustomAttributes,
  filterConversations,
  getConversationListMetadata,
  getConversationReportingEvents,
  listConversationLabels,
  toggleConversationPriority,
  toggleConversationStatus,
  toggleConversationTypingStatus,
  updateConversation,
  updateConversationCustomAttributes,
  updateConversationLastSeen,
} from "./conversations/operations.js";
import {
  DeleteMessageSchema,
  UpdateMessageStatusSchema,
  deleteMessage,
  updateMessageStatus,
} from "./messages/index.js";
import {
  CreateLabelSchema,
  DeleteLabelSchema,
  GetLabelSchema,
  ListLabelsSchema,
  UpdateLabelSchema,
  createLabel,
  deleteLabel,
  getLabel,
  listLabels,
  updateLabel,
} from "./labels/index.js";
import {
  CreateIntegrationHookSchema,
  DeleteIntegrationHookSchema,
  ListIntegrationAppsSchema,
  UpdateIntegrationHookSchema,
  createIntegrationHook,
  deleteIntegrationHook,
  listIntegrationApps,
  updateIntegrationHook,
} from "./integrations/operations.js";
import {
  CreateWebhookSchema,
  DeleteWebhookSchema,
  ListAllWebhooksSchema,
  UpdateWebhookSchema,
  createWebhook,
  deleteWebhook,
  listAllWebhooks,
  updateWebhook,
} from "./webhooks/index.js";
import {
  FetchProfileSchema,
  UpdateProfileSchema,
  fetchProfile,
  updateProfile,
} from "./profile/index.js";
import {
  AddAgentToTeamSchema,
  CreateTeamSchema,
  DeleteTeamSchema,
  GetTeamMembersSchema,
  GetTeamSchema,
  ListTeamsSchema,
  RemoveAgentFromTeamSchema,
  UpdateTeamMembersSchema,
  UpdateTeamSchema,
  addAgentToTeam,
  createTeam,
  deleteTeam,
  getTeam,
  getTeamMembers,
  listTeams,
  removeAgentFromTeam,
  updateTeam,
  updateTeamMembers,
} from "./teams/index.js";

const readOnly: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

const createOrUpdate: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
};

const idempotentUpdate: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

const destructive: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: true,
  openWorldHint: true,
};

function registerTool<Schema extends z.ZodTypeAny>(
  server: McpServer,
  name: string,
  title: string,
  method: string,
  route: string,
  purpose: string,
  argumentsDescription: string,
  returnDescription: string,
  inputSchema: Schema,
  handler: ToolCallback<Schema>,
  annotations: ToolAnnotations
) {
  server.registerTool(
    name,
    {
      title,
      description: `${purpose}\n\nAPI: ${method} ${route}\n\nArguments: ${argumentsDescription}\n\nReturns: ${returnDescription}`,
      inputSchema,
      annotations,
    },
    withMcpErrorFlag(handler)
  );
}

export function registerAdditionalTools(server: McpServer) {
  registerTool(server, "chatwoot_get_conversation_list_metadata", "Get Conversation List Metadata", "GET", "/api/v1/accounts/{account_id}/conversations/meta", "Get conversation counts for the selected account and filters.", "account_id (required); status, q, inbox_id, team_id and labels (optional); response_format.", "conversation counts and metadata.", GetConversationListMetadataSchema, getConversationListMetadata, readOnly);
  registerTool(server, "chatwoot_create_conversation", "Create Conversation", "POST", "/api/v1/accounts/{account_id}/conversations", "Create a conversation in an account.", "account_id (required) and the documented conversation create payload; response_format.", "the created conversation.", CreateConversationSchema, createConversation, createOrUpdate);
  registerTool(server, "chatwoot_filter_conversations", "Filter Conversations", "POST", "/api/v1/accounts/{account_id}/conversations/filter", "Filter conversations using the documented filter payload.", "account_id (required); page, sort_by and filter payload; response_format.", "matching conversations and pagination metadata.", FilterConversationsSchema, filterConversations, readOnly);
  registerTool(server, "chatwoot_update_conversation", "Update Conversation", "PATCH", "/api/v1/accounts/{account_id}/conversations/{conversation_id}", "Update fields on a conversation.", "account_id and conversation_id (required), plus supported update fields; response_format.", "the updated conversation.", UpdateConversationSchema, updateConversation, idempotentUpdate);
  registerTool(server, "chatwoot_toggle_status_of_a_conversation", "Toggle Conversation Status", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_status", "Change the status of a conversation.", "account_id and conversation_id (required), plus the documented status payload; response_format.", "the resulting conversation status.", ToggleConversationStatusSchema, toggleConversationStatus, createOrUpdate);
  registerTool(server, "chatwoot_toggle_priority_of_a_conversation", "Toggle Conversation Priority", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_priority", "Change the priority of a conversation.", "account_id and conversation_id (required), plus the documented priority payload; response_format.", "the resulting priority or an empty success response.", ToggleConversationPrioritySchema, toggleConversationPriority, createOrUpdate);
  registerTool(server, "chatwoot_toggle_typing_status_of_a_conversation", "Toggle Conversation Typing Status", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_typing_status", "Set typing status for a conversation.", "account_id and conversation_id (required), plus the documented typing payload; response_format.", "an empty success response.", ToggleConversationTypingStatusSchema, toggleConversationTypingStatus, createOrUpdate);
  registerTool(server, "chatwoot_update_conversation_last_seen", "Update Conversation Last Seen", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/update_last_seen", "Update the last-seen position for a conversation.", "account_id and conversation_id (required); response_format.", "the updated conversation.", UpdateConversationLastSeenSchema, updateConversationLastSeen, createOrUpdate);
  registerTool(server, "chatwoot_update_custom_attributes_of_a_conversation", "Update Conversation Custom Attributes", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/custom_attributes", "Update custom attributes on a conversation.", "account_id and conversation_id (required), plus custom attributes; response_format.", "the updated attributes.", UpdateConversationCustomAttributesSchema, updateConversationCustomAttributes, idempotentUpdate);
  registerTool(server, "chatwoot_destroy_custom_attributes_of_a_conversation", "Delete Conversation Custom Attributes", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/destroy_custom_attributes", "Remove custom attributes from a conversation.", "account_id and conversation_id (required), plus the attributes to remove; response_format.", "the updated attributes.", DestroyConversationCustomAttributesSchema, destroyConversationCustomAttributes, destructive);
  registerTool(server, "chatwoot_list_all_labels_of_a_conversation", "List Conversation Labels", "GET", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/labels", "List labels attached to a conversation.", "account_id and conversation_id (required); response_format.", "the conversation labels.", ListConversationLabelsSchema, listConversationLabels, readOnly);
  registerTool(server, "chatwoot_conversation_add_labels", "Set Conversation Labels", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/labels", "Set labels attached to a conversation.", "account_id and conversation_id (required), plus the labels array; response_format.", "the resulting conversation labels.", AddConversationLabelsSchema, addConversationLabels, idempotentUpdate);
  registerTool(server, "chatwoot_get_conversation_reporting_events", "Get Conversation Reporting Events", "GET", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/reporting_events", "Get reporting events associated with a conversation.", "account_id and conversation_id (required); response_format.", "the conversation reporting events.", GetConversationReportingEventsSchema, getConversationReportingEvents, readOnly);

  registerTool(server, "chatwoot_update_message_status", "Update Message Status", "PATCH", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}", "Update the status of a message.", "account_id, conversation_id and message_id (required), plus the documented status payload; response_format.", "the updated message or status.", UpdateMessageStatusSchema, updateMessageStatus, idempotentUpdate);
  registerTool(server, "chatwoot_delete_a_message", "Delete Message", "DELETE", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}", "Delete a message from a conversation.", "account_id, conversation_id and message_id (required); response_format.", "a success result.", DeleteMessageSchema, deleteMessage, destructive);

  registerTool(server, "chatwoot_list_contacts", "List Contacts", "GET", "/api/v1/accounts/{account_id}/contacts", "List contacts in an account.", "account_id (required); sort and page (optional); response_format.", "contacts and pagination information.", ListContactsSchema, listContacts, readOnly);
  registerTool(server, "chatwoot_create_contact", "Create Contact", "POST", "/api/v1/accounts/{account_id}/contacts", "Create a contact in an account.", "account_id and inbox_id (required), plus supported contact fields; response_format.", "the created contact.", CreateContactSchema, createContact, createOrUpdate);
  registerTool(server, "chatwoot_get_contact_details", "Get Contact Details", "GET", "/api/v1/accounts/{account_id}/contacts/{id}", "Get a contact by its account-scoped ID.", "account_id and id (required); response_format.", "the contact details.", GetContactDetailsSchema, getContactDetails, readOnly);
  registerTool(server, "chatwoot_update_contact", "Update Contact", "PUT", "/api/v1/accounts/{account_id}/contacts/{id}", "Update supported fields on a contact.", "account_id and id (required), plus supported contact fields; response_format.", "the updated contact or an empty success result.", UpdateContactSchema, updateContact, idempotentUpdate);
  registerTool(server, "chatwoot_delete_contact", "Delete Contact", "DELETE", "/api/v1/accounts/{account_id}/contacts/{id}", "Delete a contact.", "account_id and id (required); response_format.", "a success result.", DeleteContactSchema, deleteContact, destructive);
  registerTool(server, "chatwoot_list_contact_conversations", "List Contact Conversations", "GET", "/api/v1/accounts/{account_id}/contacts/{id}/conversations", "List conversations associated with a contact.", "account_id and id (required); response_format.", "the contact conversations.", ListContactConversationsSchema, listContactConversations, readOnly);
  registerTool(server, "chatwoot_search_contacts", "Search Contacts", "GET", "/api/v1/accounts/{account_id}/contacts/search", "Search contacts by supported fields.", "account_id (required); q, sort and page (optional); response_format.", "matching contacts and pagination information.", SearchContactsSchema, searchContacts, readOnly);
  registerTool(server, "chatwoot_export_contacts", "Queue Contact Export", "POST", "/api/v1/accounts/{account_id}/contacts/export", "Queue an export of contacts.", "account_id (required), plus optional export options; response_format.", "export queue confirmation or the created export.", ExportContactsSchema, exportContacts, createOrUpdate);
  registerTool(server, "chatwoot_filter_contacts", "Filter Contacts", "POST", "/api/v1/accounts/{account_id}/contacts/filter", "Filter contacts using the documented filter payload.", "account_id (required); page and filter payload; response_format.", "matching contacts and pagination information.", FilterContactsSchema, filterContacts, readOnly);
  registerTool(server, "chatwoot_create_contact_inbox", "Create Contact Inbox", "POST", "/api/v1/accounts/{account_id}/contacts/{id}/contact_inboxes", "Associate a contact with an inbox.", "account_id and id (required), plus the documented contact inbox payload; response_format.", "the created contact-inbox association.", CreateContactInboxSchema, createContactInbox, createOrUpdate);
  registerTool(server, "chatwoot_get_contactable_inboxes", "Get Contactable Inboxes", "GET", "/api/v1/accounts/{account_id}/contacts/{id}/contactable_inboxes", "List inboxes available for a contact.", "account_id and id (required); response_format.", "contactable inboxes.", GetContactableInboxesSchema, getContactableInboxes, readOnly);
  registerTool(server, "chatwoot_create_contact_export", "Create Contact Export", "POST", "/api/v1/accounts/{account_id}/data_exports", "Create a contacts or conversations export job.", "account_id (required), plus documented contact or conversation export options; response_format.", "the created data export.", CreateContactExportSchema, createContactExport, createOrUpdate);
  registerTool(server, "chatwoot_list_data_exports", "List Data Exports", "GET", "/api/v1/accounts/{account_id}/data_exports", "List data exports for an account.", "account_id (required); status and before_id (optional); response_format.", "data exports and pagination information.", ListDataExportsSchema, listDataExports, readOnly);
  registerTool(server, "chatwoot_preview_conversation_export", "Preview Conversation Export", "POST", "/api/v1/accounts/{account_id}/data_exports/preview", "Preview a conversation export without queuing it.", "account_id and conversation export options (required); response_format.", "a preview of the selected export.", PreviewConversationExportSchema, previewConversationExport, readOnly);
  registerTool(server, "chatwoot_get_data_export", "Get Data Export", "GET", "/api/v1/accounts/{account_id}/data_exports/{id}", "Get the status and details of an export.", "account_id and id (required); response_format.", "the data export details.", GetDataExportSchema, getDataExport, readOnly);
  registerTool(server, "chatwoot_retry_data_export", "Retry Data Export", "POST", "/api/v1/accounts/{account_id}/data_exports/{id}/retry", "Retry a failed or stalled data export.", "account_id and id (required); response_format.", "the retried export.", RetryDataExportSchema, retryDataExport, createOrUpdate);
  registerTool(server, "chatwoot_rerun_data_export", "Rerun Data Export", "POST", "/api/v1/accounts/{account_id}/data_exports/{id}/rerun", "Run a previous data export again.", "account_id and id (required); response_format.", "the new export run.", RerunDataExportSchema, rerunDataExport, createOrUpdate);
  registerTool(server, "chatwoot_download_data_export", "Download Data Export", "GET", "/api/v1/accounts/{account_id}/data_exports/{id}/download", "Download an export result.", "account_id and id (required); response_format.", "the export download response.", DownloadDataExportSchema, downloadDataExport, readOnly);
  registerTool(server, "chatwoot_merge_contacts", "Merge Contacts", "POST", "/api/v1/accounts/{account_id}/actions/contact_merge", "Merge one contact into another.", "account_id (required), plus the documented merge payload; response_format.", "the resulting contact after the merge.", MergeContactsSchema, mergeContacts, { ...destructive, idempotentHint: false });

  registerTool(server, "chatwoot_list_all_labels_of_a_contact", "List Contact Labels", "GET", "/api/v1/accounts/{account_id}/contacts/{id}/labels", "List labels attached to a contact.", "account_id and id (required); response_format.", "the contact labels.", ListContactLabelsSchema, listContactLabels, readOnly);
  registerTool(server, "chatwoot_contact_add_labels", "Set Contact Labels", "POST", "/api/v1/accounts/{account_id}/contacts/{id}/labels", "Set labels attached to a contact. The supplied list replaces the contact's current labels.", "account_id and id (required), plus the labels array; response_format.", "the resulting contact labels.", AddContactLabelsSchema, addContactLabels, idempotentUpdate);

  // Second batch registrations: account agents, teams, inboxes, and labels.
  registerTool(server, "chatwoot_get_account_agents", "List Account Agents", "GET", "/api/v1/accounts/{account_id}/agents", "List agents in an account.", "account_id (required); response_format.", "the account agents.", GetAccountAgentsSchema, getAccountAgents, readOnly);
  registerTool(server, "chatwoot_add_new_agent_to_account", "Add Agent to Account", "POST", "/api/v1/accounts/{account_id}/agents", "Add an agent to an account.", "account_id (required), plus the documented agent create payload; response_format.", "the created account agent.", AddNewAgentToAccountSchema, addNewAgentToAccount, createOrUpdate);
  registerTool(server, "chatwoot_update_agent_in_account", "Update Account Agent", "PATCH", "/api/v1/accounts/{account_id}/agents/{id}", "Update an agent in an account.", "account_id and id (required), plus supported agent update fields; response_format.", "the updated agent.", UpdateAgentInAccountSchema, updateAgentInAccount, idempotentUpdate);
  registerTool(server, "chatwoot_delete_agent_from_account", "Remove Agent from Account", "DELETE", "/api/v1/accounts/{account_id}/agents/{id}", "Remove an agent from an account.", "account_id and id (required); response_format.", "a success result.", DeleteAgentFromAccountSchema, deleteAgentFromAccount, destructive);
  registerTool(server, "chatwoot_list_all_teams", "List Teams", "GET", "/api/v1/accounts/{account_id}/teams", "List teams in an account.", "account_id (required); response_format.", "the account teams.", ListTeamsSchema, listTeams, readOnly);
  registerTool(server, "chatwoot_create_a_team", "Create Team", "POST", "/api/v1/accounts/{account_id}/teams", "Create a team in an account.", "account_id (required), plus the documented team payload; response_format.", "the created team.", CreateTeamSchema, createTeam, createOrUpdate);
  registerTool(server, "chatwoot_get_details_of_a_single_team", "Get Team Details", "GET", "/api/v1/accounts/{account_id}/teams/{team_id}", "Get details for one team.", "account_id and team_id (required); response_format.", "the team details.", GetTeamSchema, getTeam, readOnly);
  registerTool(server, "chatwoot_update_a_team", "Update Team", "PATCH", "/api/v1/accounts/{account_id}/teams/{team_id}", "Update a team.", "account_id and team_id (required), plus supported team fields; response_format.", "the updated team.", UpdateTeamSchema, updateTeam, idempotentUpdate);
  registerTool(server, "chatwoot_delete_a_team", "Delete Team", "DELETE", "/api/v1/accounts/{account_id}/teams/{team_id}", "Delete a team.", "account_id and team_id (required); response_format.", "a success result.", DeleteTeamSchema, deleteTeam, destructive);
  registerTool(server, "chatwoot_get_team_members", "List Team Members", "GET", "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", "List agents assigned to a team.", "account_id and team_id (required); response_format.", "the team's agents.", GetTeamMembersSchema, getTeamMembers, readOnly);
  registerTool(server, "chatwoot_add_new_agent_to_team", "Add Agent to Team", "POST", "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", "Add an agent to a team.", "account_id and team_id (required), plus the documented membership payload; response_format.", "the updated team membership.", AddAgentToTeamSchema, addAgentToTeam, createOrUpdate);
  registerTool(server, "chatwoot_update_agents_in_team", "Update Team Members", "PATCH", "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", "Update agent membership for a team.", "account_id and team_id (required), plus the documented membership payload; response_format.", "the updated team membership.", UpdateTeamMembersSchema, updateTeamMembers, idempotentUpdate);
  registerTool(server, "chatwoot_delete_agent_in_team", "Remove Agent from Team", "DELETE", "/api/v1/accounts/{account_id}/teams/{team_id}/team_members", "Remove an agent from a team.", "account_id and team_id (required), plus the documented membership payload; response_format.", "a success result.", RemoveAgentFromTeamSchema, removeAgentFromTeam, destructive);
  registerTool(server, "chatwoot_get_account_branded_email_layout", "Get Branded Email Layout", "GET", "/api/v1/accounts/{account_id}/branded_email_layout", "Get the account's branded email layout.", "account_id (required); response_format.", "the branded email layout.", GetAccountBrandedEmailLayoutSchema, getAccountBrandedEmailLayout, readOnly);
  registerTool(server, "chatwoot_update_account_branded_email_layout", "Update Branded Email Layout", "PATCH", "/api/v1/accounts/{account_id}/branded_email_layout", "Update the account's branded email layout.", "account_id (required), plus the documented layout payload; response_format.", "the updated branded email layout.", UpdateAccountBrandedEmailLayoutSchema, updateAccountBrandedEmailLayout, idempotentUpdate);
  registerTool(server, "chatwoot_list_inboxes", "List Inboxes", "GET", "/api/v1/accounts/{account_id}/inboxes", "List inboxes in an account.", "account_id (required); response_format.", "the account inboxes.", ListInboxesSchema, listInboxes, readOnly);
  registerTool(server, "chatwoot_create_inbox", "Create Inbox", "POST", "/api/v1/accounts/{account_id}/inboxes", "Create an inbox.", "account_id (required), plus the documented inbox creation payload; response_format.", "the created inbox.", CreateInboxSchema, createInbox, createOrUpdate);
  registerTool(server, "chatwoot_get_inbox", "Get Inbox", "GET", "/api/v1/accounts/{account_id}/inboxes/{id}", "Get an inbox by ID.", "account_id and id (required); response_format.", "the inbox details.", GetInboxSchema, getInbox, readOnly);
  registerTool(server, "chatwoot_update_inbox", "Update Inbox", "PATCH", "/api/v1/accounts/{account_id}/inboxes/{id}", "Update an inbox.", "account_id and id (required), plus supported inbox fields; response_format.", "the updated inbox.", UpdateInboxSchema, updateInbox, idempotentUpdate);
  registerTool(server, "chatwoot_list_whatsapp_message_templates", "List WhatsApp Message Templates", "GET", "/api/v1/accounts/{account_id}/inboxes/{id}/message_templates", "List WhatsApp message templates for an inbox.", "account_id and id (required); name (optional); response_format.", "matching message templates.", ListWhatsappMessageTemplatesSchema, listWhatsappMessageTemplates, readOnly);
  registerTool(server, "chatwoot_get_inbox_agent_bot", "Get Inbox Agent Bot", "GET", "/api/v1/accounts/{account_id}/inboxes/{id}/agent_bot", "Get the agent bot assigned to an inbox.", "account_id and id (required); response_format.", "the assigned agent bot, or null when the documented 204 response has no body.", GetInboxAgentBotSchema, getInboxAgentBot, readOnly);
  registerTool(server, "chatwoot_update_inbox_agent_bot", "Update Inbox Agent Bot", "POST", "/api/v1/accounts/{account_id}/inboxes/{id}/set_agent_bot", "Set or remove the agent bot assigned to an inbox.", "account_id and id (required), plus the documented agent bot payload; response_format.", "a success result.", UpdateInboxAgentBotSchema, updateInboxAgentBot, createOrUpdate);
  registerTool(server, "chatwoot_get_inbox_members", "List Inbox Members", "GET", "/api/v1/accounts/{account_id}/inbox_members/{inbox_id}", "List agents assigned to an inbox.", "account_id and inbox_id (required); response_format.", "the inbox members.", GetInboxMembersSchema, getInboxMembers, readOnly);
  registerTool(server, "chatwoot_add_new_agent_to_inbox", "Add Agent to Inbox", "POST", "/api/v1/accounts/{account_id}/inbox_members", "Add an agent to an inbox.", "account_id (required), plus the documented membership payload; response_format.", "the updated inbox membership.", AddNewAgentToInboxSchema, addNewAgentToInbox, createOrUpdate);
  registerTool(server, "chatwoot_update_agents_in_inbox", "Update Inbox Members", "PATCH", "/api/v1/accounts/{account_id}/inbox_members", "Update agent membership for an inbox.", "account_id (required), plus the documented membership payload; response_format.", "the updated inbox membership.", UpdateAgentsInInboxSchema, updateAgentsInInbox, idempotentUpdate);
  registerTool(server, "chatwoot_delete_agent_in_inbox", "Remove Agent from Inbox", "DELETE", "/api/v1/accounts/{account_id}/inbox_members", "Remove an agent from an inbox.", "account_id (required), plus the documented membership payload; response_format.", "a success result.", DeleteAgentInInboxSchema, deleteAgentInInbox, destructive);
  registerTool(server, "chatwoot_list_all_labels", "List Account Labels", "GET", "/api/v1/accounts/{account_id}/labels", "List labels in an account.", "account_id (required); response_format.", "the account labels.", ListLabelsSchema, listLabels, readOnly);
  registerTool(server, "chatwoot_create_a_label", "Create Label", "POST", "/api/v1/accounts/{account_id}/labels", "Create a label in an account.", "account_id (required), plus the documented label payload; response_format.", "the created label.", CreateLabelSchema, createLabel, createOrUpdate);
  registerTool(server, "chatwoot_get_details_of_a_single_label", "Get Label Details", "GET", "/api/v1/accounts/{account_id}/labels/{id}", "Get one label by ID.", "account_id and id (required); response_format.", "the label details.", GetLabelSchema, getLabel, readOnly);
  registerTool(server, "chatwoot_update_a_label", "Update Label", "PATCH", "/api/v1/accounts/{account_id}/labels/{id}", "Update a label.", "account_id and id (required), plus supported label fields; response_format.", "the updated label.", UpdateLabelSchema, updateLabel, idempotentUpdate);
  registerTool(server, "chatwoot_delete_a_label", "Delete Label", "DELETE", "/api/v1/accounts/{account_id}/labels/{id}", "Delete a label.", "account_id and id (required); response_format.", "a success result.", DeleteLabelSchema, deleteLabel, destructive);

  // Third batch registrations: custom attributes, automation rules, custom filters, and canned responses.
  registerTool(server, "chatwoot_get_account_custom_attribute", "List Custom Attributes", "GET", "/api/v1/accounts/{account_id}/custom_attribute_definitions", "List custom attribute definitions in an account.", "account_id (required); attribute_model (optional); response_format.", "the custom attribute definitions.", ListCustomAttributesSchema, listCustomAttributes, readOnly);
  registerTool(server, "chatwoot_add_new_custom_attribute_to_account", "Create Custom Attribute", "POST", "/api/v1/accounts/{account_id}/custom_attribute_definitions", "Create a custom attribute definition.", "account_id (required), plus the documented attribute payload; response_format.", "the created custom attribute definition.", CreateCustomAttributeSchema, createCustomAttribute, createOrUpdate);
  registerTool(server, "chatwoot_get_details_of_a_single_custom_attribute", "Get Custom Attribute", "GET", "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}", "Get one custom attribute definition.", "account_id and id (required); response_format.", "the custom attribute definition.", GetCustomAttributeSchema, getCustomAttribute, readOnly);
  registerTool(server, "chatwoot_update_custom_attribute_in_account", "Update Custom Attribute", "PATCH", "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}", "Update a custom attribute definition.", "account_id and id (required), plus supported update fields; response_format.", "the updated custom attribute definition.", UpdateCustomAttributeSchema, updateCustomAttribute, idempotentUpdate);
  registerTool(server, "chatwoot_delete_custom_attribute_from_account", "Delete Custom Attribute", "DELETE", "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}", "Delete a custom attribute definition.", "account_id and id (required); response_format.", "a success result.", DeleteCustomAttributeSchema, deleteCustomAttribute, destructive);

  registerTool(server, "chatwoot_get_account_automation_rule", "List Automation Rules", "GET", "/api/v1/accounts/{account_id}/automation_rules", "List automation rules in an account.", "account_id (required); page (optional); response_format.", "the account automation rules.", GetAccountAutomationRuleSchema, getAccountAutomationRule, readOnly);
  registerTool(server, "chatwoot_add_new_automation_rule_to_account", "Create Automation Rule", "POST", "/api/v1/accounts/{account_id}/automation_rules", "Create an automation rule.", "account_id (required), plus the documented automation rule payload; response_format.", "the created automation rule.", AddNewAutomationRuleToAccountSchema, addNewAutomationRuleToAccount, createOrUpdate);
  registerTool(server, "chatwoot_get_details_of_a_single_automation_rule", "Get Automation Rule", "GET", "/api/v1/accounts/{account_id}/automation_rules/{id}", "Get one automation rule.", "account_id and id (required); response_format.", "the automation rule.", GetDetailsOfASingleAutomationRuleSchema, getDetailsOfASingleAutomationRule, readOnly);
  registerTool(server, "chatwoot_update_automation_rule_in_account", "Update Automation Rule", "PATCH", "/api/v1/accounts/{account_id}/automation_rules/{id}", "Update an automation rule.", "account_id and id (required), plus supported rule fields; response_format.", "the updated automation rule.", UpdateAutomationRuleInAccountSchema, updateAutomationRuleInAccount, idempotentUpdate);
  registerTool(server, "chatwoot_delete_automation_rule_from_account", "Delete Automation Rule", "DELETE", "/api/v1/accounts/{account_id}/automation_rules/{id}", "Delete an automation rule.", "account_id and id (required); response_format.", "a success result.", DeleteAutomationRuleFromAccountSchema, deleteAutomationRuleFromAccount, destructive);

  registerTool(server, "chatwoot_list_all_filters", "List Custom Filters", "GET", "/api/v1/accounts/{account_id}/custom_filters", "List custom filters for an account.", "account_id (required); filter_type (optional); response_format.", "the custom filters.", ListAllFiltersSchema, listAllFilters, readOnly);
  registerTool(server, "chatwoot_create_a_custom_filter", "Create Custom Filter", "POST", "/api/v1/accounts/{account_id}/custom_filters", "Create a custom filter.", "account_id (required); filter_type and documented filter payload; response_format.", "the created custom filter.", CreateCustomFilterSchema, createCustomFilter, createOrUpdate);
  registerTool(server, "chatwoot_get_details_of_a_single_custom_filter", "Get Custom Filter", "GET", "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}", "Get one custom filter.", "account_id and custom_filter_id (required); response_format.", "the custom filter.", GetCustomFilterDetailsSchema, getCustomFilterDetails, readOnly);
  registerTool(server, "chatwoot_update_a_custom_filter", "Update Custom Filter", "PATCH", "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}", "Update a custom filter.", "account_id and custom_filter_id (required), plus supported filter fields; response_format.", "the updated custom filter.", UpdateCustomFilterSchema, updateCustomFilter, idempotentUpdate);
  registerTool(server, "chatwoot_delete_a_custom_filter", "Delete Custom Filter", "DELETE", "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}", "Delete a custom filter.", "account_id and custom_filter_id (required); response_format.", "a success result.", DeleteCustomFilterSchema, deleteCustomFilter, destructive);

  registerTool(server, "chatwoot_get_account_canned_response", "List Canned Responses", "GET", "/api/v1/accounts/{account_id}/canned_responses", "List canned responses in an account.", "account_id (required); response_format.", "the account canned responses.", GetAccountCannedResponseSchema, getAccountCannedResponse, readOnly);
  registerTool(server, "chatwoot_add_new_canned_response_to_account", "Create Canned Response", "POST", "/api/v1/accounts/{account_id}/canned_responses", "Create a canned response.", "account_id (required), plus the documented canned response payload; response_format.", "the created canned response.", AddNewCannedResponseToAccountSchema, addNewCannedResponseToAccount, createOrUpdate);
  registerTool(server, "chatwoot_update_canned_response_in_account", "Update Canned Response", "PATCH", "/api/v1/accounts/{account_id}/canned_responses/{id}", "Update a canned response.", "account_id and id (required), plus supported response fields; response_format.", "the updated canned response.", UpdateCannedResponseInAccountSchema, updateCannedResponseInAccount, idempotentUpdate);
  registerTool(server, "chatwoot_delete_canned_response_from_account", "Delete Canned Response", "DELETE", "/api/v1/accounts/{account_id}/canned_responses/{id}", "Delete a canned response.", "account_id and id (required); response_format.", "a success result.", DeleteCannedResponseFromAccountSchema, deleteCannedResponseFromAccount, destructive);

  // Fourth batch registrations: integrations, webhooks, help center, and profile.
  registerTool(server, "chatwoot_get_details_of_all_integrations", "List Integrations", "GET", "/api/v1/accounts/{account_id}/integrations/apps", "List integrations available to an account.", "account_id (required); response_format.", "the account integrations.", ListIntegrationAppsSchema, listIntegrationApps, readOnly);
  registerTool(server, "chatwoot_create_an_integration_hook", "Create Integration Hook", "POST", "/api/v1/accounts/{account_id}/integrations/hooks", "Create an integration hook.", "account_id (required), plus the documented hook payload; response_format.", "the created integration hook.", CreateIntegrationHookSchema, createIntegrationHook, createOrUpdate);
  registerTool(server, "chatwoot_update_an_integrations_hook", "Update Integration Hook", "PATCH", "/api/v1/accounts/{account_id}/integrations/hooks/{hook_id}", "Update an integration hook.", "account_id and hook_id (required), plus supported update fields; response_format.", "the updated integration hook.", UpdateIntegrationHookSchema, updateIntegrationHook, idempotentUpdate);
  registerTool(server, "chatwoot_delete_an_integration_hook", "Delete Integration Hook", "DELETE", "/api/v1/accounts/{account_id}/integrations/hooks/{hook_id}", "Delete an integration hook.", "account_id and hook_id (required); response_format.", "a success result.", DeleteIntegrationHookSchema, deleteIntegrationHook, destructive);

  registerTool(server, "chatwoot_list_all_webhooks", "List Webhooks", "GET", "/api/v1/accounts/{account_id}/webhooks", "List webhooks in an account.", "account_id (required); response_format.", "the account webhooks.", ListAllWebhooksSchema, listAllWebhooks, readOnly);
  registerTool(server, "chatwoot_create_a_webhook", "Create Webhook", "POST", "/api/v1/accounts/{account_id}/webhooks", "Create a webhook.", "account_id (required), plus the documented webhook payload; response_format.", "the created webhook without its secret.", CreateWebhookSchema, createWebhook, createOrUpdate);
  registerTool(server, "chatwoot_update_a_webhook", "Update Webhook", "PATCH", "/api/v1/accounts/{account_id}/webhooks/{webhook_id}", "Update a webhook.", "account_id and webhook_id (required), plus supported webhook fields; response_format.", "the updated webhook without its secret.", UpdateWebhookSchema, updateWebhook, idempotentUpdate);
  registerTool(server, "chatwoot_delete_a_webhook", "Delete Webhook", "DELETE", "/api/v1/accounts/{account_id}/webhooks/{webhook_id}", "Delete a webhook.", "account_id and webhook_id (required); response_format.", "a success result.", DeleteWebhookSchema, deleteWebhook, destructive);

  registerTool(server, "chatwoot_add_new_portal_to_account", "Create Help Center Portal", "POST", "/api/v1/accounts/{account_id}/portals", "Create a help center portal.", "account_id (required), plus the documented portal payload; response_format.", "the created portal.", AddNewPortalToAccountSchema, addNewPortalToAccount, createOrUpdate);
  registerTool(server, "chatwoot_get_portal", "List Help Center Portals", "GET", "/api/v1/accounts/{account_id}/portals", "List help center portals in an account.", "account_id (required); response_format.", "the account portals.", GetPortalSchema, getPortal, readOnly);
  registerTool(server, "chatwoot_get_details_of_a_single_portal", "Get Help Center Portal", "GET", "/api/v1/accounts/{account_id}/portals/{portal_slug}", "Get a help center portal by its slug.", "account_id and portal_slug string (required); response_format.", "the portal details.", GetPortalDetailsSchema, getPortalDetails, readOnly);
  registerTool(server, "chatwoot_update_portal_to_account", "Update Help Center Portal", "PATCH", "/api/v1/accounts/{account_id}/portals/{portal_slug}", "Update a help center portal by its slug.", "account_id and portal_slug string (required), plus supported portal fields; response_format.", "the updated portal.", UpdatePortalToAccountSchema, updatePortalToAccount, idempotentUpdate);
  registerTool(server, "chatwoot_add_new_category_to_account", "Create Help Center Category", "POST", "/api/v1/accounts/{account_id}/portals/{portal_slug}/categories", "Create a category in a help center portal.", "account_id and portal_slug string (required), plus the documented category payload; response_format.", "the created category.", AddNewCategoryToAccountSchema, addNewCategoryToAccount, createOrUpdate);
  registerTool(server, "chatwoot_add_new_article_to_account", "Create Help Center Article", "POST", "/api/v1/accounts/{account_id}/portals/{portal_slug}/articles", "Create an article in a help center portal.", "account_id and portal_slug string (required), plus the documented article payload; response_format.", "the created article.", AddNewArticleToAccountSchema, addNewArticleToAccount, createOrUpdate);

  registerTool(server, "chatwoot_get_profile", "Get User Profile", "GET", "/api/v1/profile", "Get the authenticated user's profile.", "response_format.", "the user profile with token and HMAC secrets omitted.", FetchProfileSchema, fetchProfile, readOnly);
  registerTool(server, "chatwoot_update_profile", "Update User Profile", "PUT", "/api/v1/profile", "Update the authenticated user's profile using JSON fields or a multipart avatar supplied as inline base64 bytes.", "supported profile fields; optional profile.avatar inline file object; response_format.", "the updated profile with token and HMAC secrets redacted.", UpdateProfileSchema, updateProfile, idempotentUpdate);

  // Fifth batch registrations: account, agent bots, audit logs, and campaigns.
  registerTool(server, "chatwoot_get_account_details", "Get Account Details", "GET", "/api/v1/accounts/{account_id}", "Get account details.", "account_id (required); response_format.", "the account details.", GetAccountDetailsSchema, getAccountDetails, readOnly);
  registerTool(server, "chatwoot_update_account", "Update Account", "PATCH", "/api/v1/accounts/{account_id}", "Update account fields using the documented JSON or form-urlencoded body.", "account_id (required), supported account fields, optional body_format=json|form_urlencoded; response_format.", "the updated account details.", UpdateAccountSchema, updateAccount, idempotentUpdate);
  registerTool(server, "chatwoot_list_all_account_agent_bots", "List Account Agent Bots", "GET", "/api/v1/accounts/{account_id}/agent_bots", "List agent bots in an account.", "account_id (required); response_format.", "the account agent bots with access tokens omitted.", ListAllAccountAgentBotsSchema, listAllAccountAgentBots, readOnly);
  registerTool(server, "chatwoot_create_an_account_agent_bot", "Create Account Agent Bot", "POST", "/api/v1/accounts/{account_id}/agent_bots", "Create an agent bot in an account; avatar can be a documented URL or bounded inline base64 file.", "account_id (required), supported agent bot fields and optional inline avatar; response_format.", "the created agent bot with access tokens redacted.", CreateAnAccountAgentBotSchema, createAnAccountAgentBot, createOrUpdate);
  registerTool(server, "chatwoot_get_details_of_a_single_account_agent_bot", "Get Account Agent Bot", "GET", "/api/v1/accounts/{account_id}/agent_bots/{id}", "Get one account agent bot.", "account_id and id (required); response_format.", "the agent bot with access tokens omitted.", GetDetailsOfASingleAccountAgentBotSchema, getDetailsOfASingleAccountAgentBot, readOnly);
  registerTool(server, "chatwoot_update_an_account_agent_bot", "Update Account Agent Bot", "PATCH", "/api/v1/accounts/{account_id}/agent_bots/{id}", "Update an account agent bot; avatar can be a documented URL or bounded inline base64 file.", "account_id and id (required), supported agent bot fields and optional inline avatar; response_format.", "the updated agent bot with access tokens redacted.", UpdateAnAccountAgentBotSchema, updateAnAccountAgentBot, idempotentUpdate);
  registerTool(server, "chatwoot_delete_an_account_agent_bot", "Delete Account Agent Bot", "DELETE", "/api/v1/accounts/{account_id}/agent_bots/{id}", "Delete an account agent bot.", "account_id and id (required); response_format.", "a success result.", DeleteAnAccountAgentBotSchema, deleteAnAccountAgentBot, destructive);
  registerTool(server, "chatwoot_get_account_audit_logs", "Get Account Audit Logs", "GET", "/api/v1/accounts/{account_id}/audit_logs", "List audit logs for an account.", "account_id (required); page, q, types, since, until and sort (optional); response_format.", "the account audit logs.", GetAccountAuditLogsSchema, getAccountAuditLogs, readOnly);
  registerTool(server, "chatwoot_list_campaigns", "List Campaigns", "GET", "/api/v1/accounts/{account_id}/campaigns", "List campaigns in an account.", "account_id (required); response_format.", "the account campaigns.", ListCampaignsSchema, listCampaigns, readOnly);
  registerTool(server, "chatwoot_create_campaign", "Create Campaign", "POST", "/api/v1/accounts/{account_id}/campaigns", "Create a campaign.", "account_id (required), plus the documented campaign payload; response_format.", "the created campaign.", CreateCampaignSchema, createCampaign, createOrUpdate);
  registerTool(server, "chatwoot_get_campaign", "Get Campaign", "GET", "/api/v1/accounts/{account_id}/campaigns/{id}", "Get one campaign.", "account_id and id (required); response_format.", "the campaign details.", GetCampaignSchema, getCampaign, readOnly);
  registerTool(server, "chatwoot_update_campaign", "Update Campaign", "PATCH", "/api/v1/accounts/{account_id}/campaigns/{id}", "Update a campaign.", "account_id and id (required), plus supported campaign fields; response_format.", "the updated campaign.", UpdateCampaignSchema, updateCampaign, idempotentUpdate);
  registerTool(server, "chatwoot_delete_campaign", "Delete Campaign", "DELETE", "/api/v1/accounts/{account_id}/campaigns/{id}", "Delete a campaign.", "account_id and id (required); response_format.", "a success result.", DeleteCampaignSchema, deleteCampaign, destructive);

  // Sixth batch registrations: Client API contacts, conversations, inbox, and messages.
  registerTool(server, "chatwoot_client_create_a_contact", "Create Client Contact", "POST", "/public/api/v1/inboxes/{inbox_identifier}/contacts", "Create a contact through the public Client API.", "inbox_identifier (required), optional identifier_hash, and documented public contact fields; response_format.", "the created public contact.", CreateAContactSchema, createAContact, createOrUpdate);
  registerTool(server, "chatwoot_client_get_details_of_a_contact", "Get Client Contact", "GET", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}", "Get a contact through the public Client API.", "inbox_identifier and contact_identifier (required), optional identifier_hash; response_format.", "the public contact.", GetDetailsOfAContactSchema, getDetailsOfAContact, readOnly);
  registerTool(server, "chatwoot_client_update_a_contact", "Update Client Contact", "PATCH", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}", "Update a contact through the public Client API.", "inbox_identifier and contact_identifier (required), optional identifier_hash, and supported contact fields; response_format.", "the updated public contact.", UpdateAContactSchema, updateAContact, idempotentUpdate);

  registerTool(server, "chatwoot_client_create_a_conversation", "Create Client Conversation", "POST", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations", "Create a conversation through the public Client API.", "inbox_identifier and contact_identifier (required), optional identifier_hash and documented conversation fields; response_format.", "the created public conversation.", CreateClientConversationSchema, createClientConversation, createOrUpdate);
  registerTool(server, "chatwoot_client_list_all_contact_conversations", "List Client Contact Conversations", "GET", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations", "List conversations for a contact through the public Client API.", "inbox_identifier and contact_identifier (required), optional identifier_hash; response_format.", "the public conversations for the contact.", ListClientContactConversationsSchema, listClientContactConversations, readOnly);
  registerTool(server, "chatwoot_client_get_single_conversation", "Get Client Conversation", "GET", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}", "Get a conversation through the public Client API.", "inbox_identifier, contact_identifier, and conversation_id (required), optional identifier_hash; response_format.", "the public conversation.", GetClientConversationSchema, getClientConversation, readOnly);
  registerTool(server, "chatwoot_client_resolve_conversation", "Resolve Client Conversation", "POST", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_status", "Resolve a conversation through the public Client API.", "inbox_identifier, contact_identifier, and conversation_id (required), optional identifier_hash; response_format.", "the updated public conversation.", ResolveClientConversationSchema, resolveClientConversation, idempotentUpdate);
  registerTool(server, "chatwoot_client_toggle_typing_status", "Set Client Typing Status", "POST", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_typing", "Set a contact's typing status through the public Client API.", "inbox_identifier, contact_identifier, conversation_id, and typing_status (required), optional identifier_hash; response_format.", "the API result.", ToggleClientTypingStatusSchema, toggleClientTypingStatus, idempotentUpdate);
  registerTool(server, "chatwoot_client_update_last_seen", "Update Client Last Seen", "POST", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/update_last_seen", "Update a contact's last-seen position through the public Client API.", "inbox_identifier, contact_identifier, and conversation_id (required), optional identifier_hash; response_format.", "the API result.", UpdateClientLastSeenSchema, updateClientLastSeen, idempotentUpdate);

  registerTool(server, "chatwoot_client_get_details_of_a_inbox", "Get Client Inbox Details", "GET", "/public/api/v1/inboxes/{inbox_identifier}", "Get public inbox details through the Client API.", "inbox_identifier (required); response_format.", "the public inbox details.", GetDetailsOfAnInboxSchema, getDetailsOfAnInbox, readOnly);

  registerTool(server, "chatwoot_client_create_a_message", "Create Client Message", "POST", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages", "Create a message through the public Client API.", "inbox_identifier, contact_identifier, and conversation_id (required), optional identifier_hash, and documented message fields; response_format.", "the created public message.", CreateClientMessageSchema, createClientMessage, createOrUpdate);
  registerTool(server, "chatwoot_client_list_all_conversation_messages", "List Client Conversation Messages", "GET", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages", "List messages through the public Client API.", "inbox_identifier, contact_identifier, and conversation_id (required), optional identifier_hash; response_format.", "the public messages in the conversation.", ListAllConversationMessagesSchema, listAllConversationMessages, readOnly);
  registerTool(server, "chatwoot_client_update_a_message", "Update Client Message", "PATCH", "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages/{message_id}", "Update a message through the public Client API.", "inbox_identifier, contact_identifier, conversation_id, and message_id (required), optional identifier_hash, and documented message fields; response_format.", "the updated public message.", UpdateClientMessageSchema, updateClientMessage, idempotentUpdate);

  // Seventh batch registrations: conversation assignments and Platform API.
  registerTool(server, "chatwoot_assign_a_conversation", "Assign Conversation", "POST", "/api/v1/accounts/{account_id}/conversations/{conversation_id}/assignments", "Assign a conversation to an account user or team.", "account_id and conversation_id (required); assignee_id and team_id are optional; response_format.", "the assigned user with token fields omitted.", AssignConversationSchema, assignConversation, idempotentUpdate);

  registerTool(server, "chatwoot_platform_list_all_account_users", "List Platform Account Users", "GET", "/platform/api/v1/accounts/{account_id}/account_users", "List users attached to an account through the Platform API.", "account_id (required); response_format.", "the account users with token fields omitted.", ListAllAccountUsersSchema, listAllAccountUsers, readOnly);
  registerTool(server, "chatwoot_platform_create_an_account_user", "Create Platform Account User", "POST", "/platform/api/v1/accounts/{account_id}/account_users", "Create an account user through the Platform API.", "account_id (required), plus the documented account-user payload; response_format.", "the created account user with token fields omitted.", CreateAnAccountUserSchema, createAnAccountUser, createOrUpdate);
  registerTool(server, "chatwoot_platform_delete_an_account_user", "Delete Platform Account User", "DELETE", "/platform/api/v1/accounts/{account_id}/account_users", "Delete an account user through the Platform API. The controller-verified user_id query selector is an extension omitted from Swagger; require explicit local confirmation. A 200 response does not prove the association existed or was deleted.", "account_id and positive user_id (required); confirm_delete must be true; response_format.", "request_accepted and HTTP status, with deletion_confirmed always false because the controller returns an empty 200 even when no user matched.", DeleteAnAccountUserSchema, deleteAnAccountUser, destructive);

  registerTool(server, "chatwoot_platform_create_an_account", "Create Platform Account", "POST", "/platform/api/v1/accounts", "Create an account through the Platform API.", "the documented account payload; response_format.", "the created account with token fields omitted.", CreatePlatformAccountSchema, createPlatformAccount, createOrUpdate);
  registerTool(server, "chatwoot_platform_get_details_of_an_account", "Get Platform Account", "GET", "/platform/api/v1/accounts/{account_id}", "Get an account through the Platform API.", "account_id (required); response_format.", "the account with token fields omitted.", GetPlatformAccountSchema, getPlatformAccount, readOnly);
  registerTool(server, "chatwoot_platform_update_an_account", "Update Platform Account", "PATCH", "/platform/api/v1/accounts/{account_id}", "Update an account through the Platform API.", "account_id (required), plus supported account fields; response_format.", "the updated account with token fields omitted.", UpdatePlatformAccountSchema, updatePlatformAccount, idempotentUpdate);
  registerTool(server, "chatwoot_platform_delete_an_account", "Delete Platform Account", "DELETE", "/platform/api/v1/accounts/{account_id}", "Delete an account through the Platform API.", "account_id (required); response_format.", "a success result.", DeletePlatformAccountSchema, deletePlatformAccount, destructive);

  registerTool(server, "chatwoot_platform_list_all_agent_bots", "List Platform Agent Bots", "GET", "/platform/api/v1/agent_bots", "List agent bots through the Platform API.", "response_format.", "the platform agent bots with access tokens omitted.", ListAllAgentBotsSchema, listAllAgentBots, readOnly);
  registerTool(server, "chatwoot_platform_create_an_agent_bot", "Create Platform Agent Bot", "POST", "/platform/api/v1/agent_bots", "Create an agent bot through the Platform API; avatar can be a documented URL or bounded inline base64 file.", "the documented agent-bot payload and optional inline avatar; response_format.", "the created agent bot with access tokens redacted.", CreateAnAgentBotSchema, createAnAgentBot, createOrUpdate);
  registerTool(server, "chatwoot_platform_get_details_of_a_single_agent_bot", "Get Platform Agent Bot", "GET", "/platform/api/v1/agent_bots/{id}", "Get an agent bot through the Platform API.", "id (required); response_format.", "the agent bot with access tokens omitted.", GetDetailsOfASingleAgentBotSchema, getDetailsOfASingleAgentBot, readOnly);
  registerTool(server, "chatwoot_platform_update_an_agent_bot", "Update Platform Agent Bot", "PATCH", "/platform/api/v1/agent_bots/{id}", "Update an agent bot through the Platform API; avatar can be a documented URL or bounded inline base64 file.", "id (required), supported agent-bot fields and optional inline avatar; response_format.", "the updated agent bot with access tokens redacted.", UpdateAnAgentBotSchema, updateAnAgentBot, idempotentUpdate);
  registerTool(server, "chatwoot_platform_delete_an_agent_bot", "Delete Platform Agent Bot", "DELETE", "/platform/api/v1/agent_bots/{id}", "Delete an agent bot through the Platform API.", "id (required); response_format.", "a success result.", DeleteAnAgentBotSchema, deleteAnAgentBot, destructive);

  // Eighth batch registrations: platform users, reports, and CSAT survey page.
  registerTool(server, "chatwoot_platform_create_a_user", "Create Platform User", "POST", "/platform/api/v1/users", "Create a user through the Platform API.", "the documented user payload; response_format.", "the created user with token and HMAC fields omitted.", CreateAUserSchema, createAUser, createOrUpdate);
  registerTool(server, "chatwoot_platform_get_details_of_a_user", "Get Platform User", "GET", "/platform/api/v1/users/{id}", "Get a user through the Platform API.", "id (required); response_format.", "the user with token and HMAC fields omitted.", GetDetailsOfAUserSchema, getDetailsOfAUser, readOnly);
  registerTool(server, "chatwoot_platform_update_a_user", "Update Platform User", "PATCH", "/platform/api/v1/users/{id}", "Update a user through the Platform API.", "id (required), plus supported user fields; response_format.", "the updated user with token and HMAC fields omitted.", UpdateAUserSchema, updateAUser, idempotentUpdate);
  registerTool(server, "chatwoot_platform_delete_a_user", "Delete Platform User", "DELETE", "/platform/api/v1/users/{id}", "Delete a user through the Platform API.", "id (required); response_format.", "a success result.", DeleteAUserSchema, deleteAUser, destructive);
  registerTool(server, "chatwoot_platform_get_sso_url_of_a_user", "Get Platform User SSO URL", "GET", "/platform/api/v1/users/{id}/login", "Get a user's SSO URL through the Platform API. The shared redaction policy masks sensitive values in query strings, fragments, paths, and text.", "id (required); response_format.", "the SSO URL with sensitive values redacted.", GetSsoUrlOfAUserSchema, getSsoUrlOfAUser, readOnly);
  registerTool(server, "chatwoot_platform_post_user_token", "Request Platform User Token", "POST", "/platform/api/v1/users/{id}/token", "Request a platform user token. The shared redaction policy masks credential fields and token strings in text.", "id (required); response_format.", "the token response with credential fields redacted.", PostUserTokenSchema, postUserToken, createOrUpdate);

  registerTool(server, "chatwoot_get_account_reporting_events", "Get Account Reporting Events", "GET", "/api/v1/accounts/{account_id}/reporting_events", "Get reporting events for an account.", "account_id (required); documented reporting filters and response_format.", "the account reporting events.", GetAccountReportingEventsSchema, getAccountReportingEvents, readOnly);
  registerTool(server, "chatwoot_list_all_conversation_statistics", "List Conversation Statistics", "GET", "/api/v2/accounts/{account_id}/reports", "Get account conversation statistics.", "account_id (required); documented report filters and response_format.", "the account conversation statistics.", ListAllConversationStatisticsSchema, listAllConversationStatistics, readOnly);
  registerTool(server, "chatwoot_list_all_conversation_statistics_summary", "List Conversation Statistics Summary", "GET", "/api/v2/accounts/{account_id}/reports/summary", "Get summary conversation statistics.", "account_id (required); documented report filters and response_format.", "the conversation statistics summary.", ListAllConversationStatisticsSummarySchema, listAllConversationStatisticsSummary, readOnly);
  registerTool(server, "chatwoot_download_conversation_summary", "Download Conversation Summary", "GET", "/api/v2/accounts/{account_id}/reports/conversations_summary", "Download a conversation summary report.", "account_id (required); documented report filters and response_format.", "the conversation summary report.", DownloadConversationSummarySchema, downloadConversationSummary, readOnly);
  registerTool(server, "chatwoot_get_account_conversation_metrics", "Get Account Conversation Metrics", "GET", "/api/v2/accounts/{account_id}/reports/conversations", "Get account conversation metrics.", "account_id (required); documented report filters and response_format.", "the account conversation metrics.", GetAccountConversationMetricsSchema, getAccountConversationMetrics, readOnly);
  registerTool(server, "chatwoot_get_agent_conversation_metrics", "Get Agent Conversation Metrics", "GET", "/api/v2/accounts/{account_id}/reports/conversations/", "Get conversation metrics by agent.", "account_id and type=agent (required); user_id (optional); response_format.", "an array of agent conversation metrics.", GetAgentConversationMetricsSchema, getAgentConversationMetrics, readOnly);
  registerTool(server, "chatwoot_get_channel_summary_report", "Get Channel Summary Report", "GET", "/api/v2/accounts/{account_id}/summary_reports/channel", "Get a channel summary report.", "account_id (required); documented report filters and response_format.", "the channel summary report.", GetChannelSummaryReportSchema, getChannelSummaryReport, readOnly);
  registerTool(server, "chatwoot_get_inbox_summary_report", "Get Inbox Summary Report", "GET", "/api/v2/accounts/{account_id}/summary_reports/inbox", "Get an inbox summary report.", "account_id (required); documented report filters and response_format.", "the inbox summary report.", GetInboxSummaryReportSchema, getInboxSummaryReport, readOnly);
  registerTool(server, "chatwoot_get_agent_summary_report", "Get Agent Summary Report", "GET", "/api/v2/accounts/{account_id}/summary_reports/agent", "Get an agent summary report.", "account_id (required); documented report filters and response_format.", "the agent summary report.", GetAgentSummaryReportSchema, getAgentSummaryReport, readOnly);
  registerTool(server, "chatwoot_get_team_summary_report", "Get Team Summary Report", "GET", "/api/v2/accounts/{account_id}/summary_reports/team", "Get a team summary report.", "account_id (required); documented report filters and response_format.", "the team summary report.", GetTeamSummaryReportSchema, getTeamSummaryReport, readOnly);
  registerTool(server, "chatwoot_get_first_response_time_distribution", "Get First Response Time Distribution", "GET", "/api/v2/accounts/{account_id}/reports/first_response_time_distribution", "Get the first response time distribution.", "account_id (required); documented date filters and response_format.", "the first response time distribution.", GetFirstResponseTimeDistributionSchema, getFirstResponseTimeDistribution, readOnly);
  registerTool(server, "chatwoot_get_inbox_label_matrix", "Get Inbox Label Matrix", "GET", "/api/v2/accounts/{account_id}/reports/inbox_label_matrix", "Get the inbox-label matrix report.", "account_id (required); documented inbox and label filters and response_format.", "the inbox-label matrix.", GetInboxLabelMatrixSchema, getInboxLabelMatrix, readOnly);
  registerTool(server, "chatwoot_get_outgoing_messages_count", "Get Outgoing Messages Count", "GET", "/api/v2/accounts/{account_id}/reports/outgoing_messages_count", "Get outgoing message counts grouped by entity.", "account_id (required); documented date/group filters and response_format.", "outgoing message counts.", GetOutgoingMessagesCountSchema, getOutgoingMessagesCount, readOnly);

  registerTool(server, "chatwoot_special_get_csat_survey_page", "Get CSAT Survey Page", "GET", "/survey/responses/{conversation_uuid}", "Get the CSAT survey page response for a conversation UUID.", "conversation_uuid (required); response_format.", "the response status and effective URL when available; the documented response has no body schema.", GetCsatSurveyPageSchema, getCsatSurveyPage, readOnly);
}
