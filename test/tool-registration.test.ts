import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import { registerAdditionalTools } from "../src/tools/register-additional-tools.js";
import { initializeClient } from "../src/services/chatwoot-client.js";

describe("Chatwoot tool registration", () => {
  it("exposes every implemented batch tool exactly once", async () => {
    const server = new McpServer({ name: "chatwoot-test", version: "1.0.0" });
    registerAdditionalTools(server);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "tool-list-test", version: "1.0.0" });

    try {
      await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
      const { tools } = await client.listTools();
      const names = tools.map((tool) => tool.name).sort();

      expect(names).toEqual([
        "chatwoot_contact_add_labels",
        "chatwoot_conversation_add_labels",
        "chatwoot_create_contact",
        "chatwoot_create_contact_export",
        "chatwoot_create_contact_inbox",
        "chatwoot_create_conversation",
        "chatwoot_delete_a_message",
        "chatwoot_delete_contact",
        "chatwoot_destroy_custom_attributes_of_a_conversation",
        "chatwoot_download_data_export",
        "chatwoot_export_contacts",
        "chatwoot_filter_contacts",
        "chatwoot_filter_conversations",
        "chatwoot_get_contact_details",
        "chatwoot_get_contactable_inboxes",
        "chatwoot_get_conversation_list_metadata",
        "chatwoot_get_conversation_reporting_events",
        "chatwoot_get_data_export",
        "chatwoot_list_all_labels_of_a_contact",
        "chatwoot_list_contact_conversations",
        "chatwoot_list_contacts",
        "chatwoot_list_data_exports",
        "chatwoot_list_all_labels_of_a_conversation",
        "chatwoot_merge_contacts",
        "chatwoot_preview_conversation_export",
        "chatwoot_retry_data_export",
        "chatwoot_rerun_data_export",
        "chatwoot_search_contacts",
        "chatwoot_toggle_priority_of_a_conversation",
        "chatwoot_toggle_status_of_a_conversation",
        "chatwoot_toggle_typing_status_of_a_conversation",
        "chatwoot_update_contact",
        "chatwoot_update_conversation",
        "chatwoot_update_custom_attributes_of_a_conversation",
        "chatwoot_update_conversation_last_seen",
        "chatwoot_update_message_status",
        "chatwoot_get_account_agents",
        "chatwoot_add_new_agent_to_account",
        "chatwoot_update_agent_in_account",
        "chatwoot_delete_agent_from_account",
        "chatwoot_list_all_teams",
        "chatwoot_create_a_team",
        "chatwoot_get_details_of_a_single_team",
        "chatwoot_update_a_team",
        "chatwoot_delete_a_team",
        "chatwoot_get_team_members",
        "chatwoot_add_new_agent_to_team",
        "chatwoot_update_agents_in_team",
        "chatwoot_delete_agent_in_team",
        "chatwoot_get_account_branded_email_layout",
        "chatwoot_update_account_branded_email_layout",
        "chatwoot_list_inboxes",
        "chatwoot_create_inbox",
        "chatwoot_get_inbox",
        "chatwoot_update_inbox",
        "chatwoot_list_whatsapp_message_templates",
        "chatwoot_get_inbox_agent_bot",
        "chatwoot_update_inbox_agent_bot",
        "chatwoot_get_inbox_members",
        "chatwoot_add_new_agent_to_inbox",
        "chatwoot_update_agents_in_inbox",
        "chatwoot_delete_agent_in_inbox",
        "chatwoot_list_all_labels",
        "chatwoot_create_a_label",
        "chatwoot_get_details_of_a_single_label",
        "chatwoot_update_a_label",
        "chatwoot_delete_a_label",
        "chatwoot_get_account_custom_attribute",
        "chatwoot_add_new_custom_attribute_to_account",
        "chatwoot_get_details_of_a_single_custom_attribute",
        "chatwoot_update_custom_attribute_in_account",
        "chatwoot_delete_custom_attribute_from_account",
        "chatwoot_get_account_automation_rule",
        "chatwoot_add_new_automation_rule_to_account",
        "chatwoot_get_details_of_a_single_automation_rule",
        "chatwoot_update_automation_rule_in_account",
        "chatwoot_delete_automation_rule_from_account",
        "chatwoot_list_all_filters",
        "chatwoot_create_a_custom_filter",
        "chatwoot_get_details_of_a_single_custom_filter",
        "chatwoot_update_a_custom_filter",
        "chatwoot_delete_a_custom_filter",
        "chatwoot_get_account_canned_response",
        "chatwoot_add_new_canned_response_to_account",
        "chatwoot_update_canned_response_in_account",
        "chatwoot_delete_canned_response_from_account",
        "chatwoot_get_details_of_all_integrations",
        "chatwoot_create_an_integration_hook",
        "chatwoot_update_an_integrations_hook",
        "chatwoot_delete_an_integration_hook",
        "chatwoot_list_all_webhooks",
        "chatwoot_create_a_webhook",
        "chatwoot_update_a_webhook",
        "chatwoot_delete_a_webhook",
        "chatwoot_add_new_portal_to_account",
        "chatwoot_get_portal",
        "chatwoot_get_details_of_a_single_portal",
        "chatwoot_update_portal_to_account",
        "chatwoot_add_new_category_to_account",
        "chatwoot_add_new_article_to_account",
        "chatwoot_get_profile",
        "chatwoot_update_profile",
        "chatwoot_get_account_details",
        "chatwoot_update_account",
        "chatwoot_list_all_account_agent_bots",
        "chatwoot_create_an_account_agent_bot",
        "chatwoot_get_details_of_a_single_account_agent_bot",
        "chatwoot_update_an_account_agent_bot",
        "chatwoot_delete_an_account_agent_bot",
        "chatwoot_get_account_audit_logs",
        "chatwoot_list_campaigns",
        "chatwoot_create_campaign",
        "chatwoot_get_campaign",
        "chatwoot_update_campaign",
        "chatwoot_delete_campaign",
        "chatwoot_client_create_a_contact",
        "chatwoot_client_get_details_of_a_contact",
        "chatwoot_client_update_a_contact",
        "chatwoot_client_create_a_conversation",
        "chatwoot_client_list_all_contact_conversations",
        "chatwoot_client_get_single_conversation",
        "chatwoot_client_resolve_conversation",
        "chatwoot_client_toggle_typing_status",
        "chatwoot_client_update_last_seen",
        "chatwoot_client_get_details_of_a_inbox",
        "chatwoot_client_create_a_message",
        "chatwoot_client_list_all_conversation_messages",
        "chatwoot_client_update_a_message",
        "chatwoot_assign_a_conversation",
        "chatwoot_platform_list_all_account_users",
        "chatwoot_platform_create_an_account_user",
        "chatwoot_platform_delete_an_account_user",
        "chatwoot_platform_create_an_account",
        "chatwoot_platform_get_details_of_an_account",
        "chatwoot_platform_update_an_account",
        "chatwoot_platform_delete_an_account",
        "chatwoot_platform_list_all_agent_bots",
        "chatwoot_platform_create_an_agent_bot",
        "chatwoot_platform_get_details_of_a_single_agent_bot",
        "chatwoot_platform_update_an_agent_bot",
        "chatwoot_platform_delete_an_agent_bot",
        "chatwoot_platform_create_a_user",
        "chatwoot_platform_get_details_of_a_user",
        "chatwoot_platform_update_a_user",
        "chatwoot_platform_delete_a_user",
        "chatwoot_platform_get_sso_url_of_a_user",
        "chatwoot_platform_post_user_token",
        "chatwoot_get_account_reporting_events",
        "chatwoot_list_all_conversation_statistics",
        "chatwoot_list_all_conversation_statistics_summary",
        "chatwoot_download_conversation_summary",
        "chatwoot_get_account_conversation_metrics",
        "chatwoot_get_agent_conversation_metrics",
        "chatwoot_get_channel_summary_report",
        "chatwoot_get_inbox_summary_report",
        "chatwoot_get_agent_summary_report",
        "chatwoot_get_team_summary_report",
        "chatwoot_get_first_response_time_distribution",
        "chatwoot_get_inbox_label_matrix",
        "chatwoot_get_outgoing_messages_count",
        "chatwoot_special_get_csat_survey_page",
      ].sort());
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });

  it("requires explicit confirmation before the destructive account-user tool can run", async () => {
    const server = new McpServer({ name: "chatwoot-test", version: "1.0.0" });
    registerAdditionalTools(server);
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "tool-error-test", version: "1.0.0" });

    try {
      await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
      const result = await client.callTool({
        name: "chatwoot_platform_delete_an_account_user",
        arguments: { account_id: 9, user_id: 12, response_format: "json" },
      });
      expect(result.isError).toBe(true);
      expect(JSON.stringify(result)).toMatch(/confirm_delete/i);
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });

  it("marks an empty HTTP 500 on a destructive tool call as an MCP error", async () => {
    const fetchMock = vi.fn(async () => new Response("", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    await initializeClient({
      baseUrl: "https://chatwoot.example.test",
      apiAccessToken: "synthetic-application-token",
    });
    const server = new McpServer({ name: "chatwoot-test", version: "1.0.0" });
    registerAdditionalTools(server);
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "http-error-test", version: "1.0.0" });

    try {
      await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
      const result = await client.callTool({
        name: "chatwoot_delete_a_team",
        arguments: { account_id: 9, team_id: 2, response_format: "json" },
      });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(result.isError).toBe(true);
      expect(JSON.stringify(result)).not.toMatch(/deleted successfully/i);
    } finally {
      vi.unstubAllGlobals();
      await Promise.all([client.close(), server.close()]);
    }
  });
});
