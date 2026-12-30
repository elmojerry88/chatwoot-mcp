# Chatwoot MCP Server

Model Context Protocol (MCP) server for Chatwoot API integration. Enables AI assistants to manage customer conversations, messages, and contacts in Chatwoot.

## Features

- **Conversations Management**: List, filter, and retrieve conversation details
- **Message Operations**: Read message history and send new messages
- **Type-Safe**: Built with TypeScript using OpenAPI-generated types
- **Flexible Auth**: Supports both API token (recommended) and JWT authentication

## Tools Provided

### Conversations

- `chatwoot_list_conversations` - List conversations with documented status, assignee, inbox, team, label, search, and sort filters
- `chatwoot_get_conversation` - Get detailed info for a specific conversation
- `chatwoot_get_conversation_list_metadata` - Get filtered conversation counts
- `chatwoot_create_conversation` - Create a conversation
- `chatwoot_filter_conversations` - Filter conversations with the documented payload
- `chatwoot_update_conversation` - Update conversation fields
- `chatwoot_assign_a_conversation` - Assign a conversation to an account user or team
- `chatwoot_toggle_status_of_a_conversation` - Change conversation status
- `chatwoot_toggle_priority_of_a_conversation` - Change conversation priority
- `chatwoot_toggle_typing_status_of_a_conversation` - Set typing status
- `chatwoot_update_conversation_last_seen` - Update the last-seen position
- `chatwoot_update_custom_attributes_of_a_conversation` - Update custom attributes
- `chatwoot_destroy_custom_attributes_of_a_conversation` - Remove custom attributes
- `chatwoot_list_all_labels_of_a_conversation` - List conversation labels
- `chatwoot_conversation_add_labels` - Set conversation labels
- `chatwoot_get_conversation_reporting_events` - Get reporting events

### Messages

- `chatwoot_list_messages` - List messages with the documented `after` and `before` cursors
- `chatwoot_create_message` - Send a message or create an internal note, including documented content and WhatsApp template fields; attachments can be supplied as inline base64 bytes
- `chatwoot_update_message_status` - Update message status
- `chatwoot_delete_a_message` - Delete a message

### Contacts

- `chatwoot_list_contacts` - List contacts
- `chatwoot_create_contact` - Create a contact
- `chatwoot_get_contact_details` - Get contact details
- `chatwoot_update_contact` - Update a contact
- `chatwoot_delete_contact` - Delete a contact
- `chatwoot_list_contact_conversations` - List conversations for a contact
- `chatwoot_search_contacts` - Search contacts
- `chatwoot_export_contacts` - Queue a contact export
- `chatwoot_filter_contacts` - Filter contacts
- `chatwoot_create_contact_inbox` - Associate a contact with an inbox
- `chatwoot_get_contactable_inboxes` - List inboxes available for a contact
- `chatwoot_create_contact_export` - Create a contact or conversation export
- `chatwoot_list_data_exports` - List data exports
- `chatwoot_preview_conversation_export` - Preview a conversation export
- `chatwoot_get_data_export` - Get export details
- `chatwoot_retry_data_export` - Retry a failed or stalled export
- `chatwoot_rerun_data_export` - Rerun a prior export
- `chatwoot_download_data_export` - Download an export result
- `chatwoot_merge_contacts` - Merge contacts

### Contact labels

- `chatwoot_list_all_labels_of_a_contact` - List labels attached to a contact
- `chatwoot_contact_add_labels` - Set labels attached to a contact

### Agents

- `chatwoot_get_account_agents` - List agents in an account
- `chatwoot_add_new_agent_to_account` - Add an agent to an account
- `chatwoot_update_agent_in_account` - Update an account agent
- `chatwoot_delete_agent_from_account` - Remove an agent from an account

### Teams

- `chatwoot_list_all_teams` - List teams
- `chatwoot_create_a_team` - Create a team
- `chatwoot_get_details_of_a_single_team` - Get team details
- `chatwoot_update_a_team` - Update a team
- `chatwoot_delete_a_team` - Delete a team
- `chatwoot_get_team_members` - List team members
- `chatwoot_add_new_agent_to_team` - Add an agent to a team
- `chatwoot_update_agents_in_team` - Update team members
- `chatwoot_delete_agent_in_team` - Remove an agent from a team

### Inboxes

- `chatwoot_get_account_branded_email_layout` - Get branded email layout
- `chatwoot_update_account_branded_email_layout` - Update branded email layout
- `chatwoot_list_inboxes` - List inboxes
- `chatwoot_create_inbox` - Create an inbox
- `chatwoot_get_inbox` - Get inbox details
- `chatwoot_update_inbox` - Update an inbox
- `chatwoot_list_whatsapp_message_templates` - List WhatsApp message templates
- `chatwoot_get_inbox_agent_bot` - Get an inbox agent bot
- `chatwoot_update_inbox_agent_bot` - Set or remove an inbox agent bot
- `chatwoot_get_inbox_members` - List inbox members
- `chatwoot_add_new_agent_to_inbox` - Add an agent to an inbox
- `chatwoot_update_agents_in_inbox` - Update inbox members
- `chatwoot_delete_agent_in_inbox` - Remove an agent from an inbox

### Labels

- `chatwoot_list_all_labels` - List account labels
- `chatwoot_create_a_label` - Create a label
- `chatwoot_get_details_of_a_single_label` - Get label details
- `chatwoot_update_a_label` - Update a label
- `chatwoot_delete_a_label` - Delete a label

### Custom attributes

- `chatwoot_get_account_custom_attribute` - List custom attribute definitions
- `chatwoot_add_new_custom_attribute_to_account` - Create a custom attribute
- `chatwoot_get_details_of_a_single_custom_attribute` - Get a custom attribute
- `chatwoot_update_custom_attribute_in_account` - Update a custom attribute
- `chatwoot_delete_custom_attribute_from_account` - Delete a custom attribute

### Automation rules

- `chatwoot_get_account_automation_rule` - List automation rules
- `chatwoot_add_new_automation_rule_to_account` - Create an automation rule
- `chatwoot_get_details_of_a_single_automation_rule` - Get an automation rule
- `chatwoot_update_automation_rule_in_account` - Update an automation rule
- `chatwoot_delete_automation_rule_from_account` - Delete an automation rule

### Custom filters

- `chatwoot_list_all_filters` - List custom filters
- `chatwoot_create_a_custom_filter` - Create a custom filter
- `chatwoot_get_details_of_a_single_custom_filter` - Get a custom filter
- `chatwoot_update_a_custom_filter` - Update a custom filter
- `chatwoot_delete_a_custom_filter` - Delete a custom filter

### Canned responses

- `chatwoot_get_account_canned_response` - List canned responses
- `chatwoot_add_new_canned_response_to_account` - Create a canned response
- `chatwoot_update_canned_response_in_account` - Update a canned response
- `chatwoot_delete_canned_response_from_account` - Delete a canned response

### Integrations

- `chatwoot_get_details_of_all_integrations` - List available integrations
- `chatwoot_create_an_integration_hook` - Create an integration hook
- `chatwoot_update_an_integrations_hook` - Update an integration hook
- `chatwoot_delete_an_integration_hook` - Delete an integration hook

### Webhooks

- `chatwoot_list_all_webhooks` - List webhooks
- `chatwoot_create_a_webhook` - Create a webhook
- `chatwoot_update_a_webhook` - Update a webhook
- `chatwoot_delete_a_webhook` - Delete a webhook

### Help center

- `chatwoot_add_new_portal_to_account` - Create a portal
- `chatwoot_get_portal` - List portals
- `chatwoot_get_details_of_a_single_portal` - Get portal details by slug
- `chatwoot_update_portal_to_account` - Update a portal by slug
- `chatwoot_add_new_category_to_account` - Create a portal category
- `chatwoot_add_new_article_to_account` - Create a portal article

### Profile

- `chatwoot_get_profile` - Get the authenticated user's profile
- `chatwoot_update_profile` - Update profile fields and upload an avatar

Contact create and update accept either `avatar_url` or an inline base64 avatar object. Message attachments use inline base64 bytes and multipart transport. The server never opens a caller-provided local path for an upload. Individual files are limited to 10 MiB, and one message's attachments are limited to 10 MiB total.
Profile updates support both the documented JSON fields and multipart avatar upload using inline base64 bytes.

JWT tokens are stored under `~/.chatwoot-mcp` only when the directory and cache file have owner-only permissions (0700 and 0600). Cache writes use an atomic replacement; unsafe existing permissions are rejected. If the platform cannot verify file ownership, JWT authentication continues without caching. Tool output redacts recognized sensitive fields and registered credentials. Both text and `structuredContent` are bounded by the configured character limit; truncated structured results include `_mcp_truncation` metadata and a narrowing/pagination hint.

### Account

- `chatwoot_get_account_details` - Get account details
- `chatwoot_update_account` - Update account fields using the documented JSON or form-urlencoded body

### Account agent bots

- `chatwoot_list_all_account_agent_bots` - List agent bots in an account
- `chatwoot_create_an_account_agent_bot` - Create an account agent bot
- `chatwoot_get_details_of_a_single_account_agent_bot` - Get an account agent bot
- `chatwoot_update_an_account_agent_bot` - Update an account agent bot
- `chatwoot_delete_an_account_agent_bot` - Delete an account agent bot

Account agent bot create and update accept either `avatar_url` or an inline base64 avatar object.

### Audit logs

- `chatwoot_get_account_audit_logs` - List audit logs for an account

### Campaigns

- `chatwoot_list_campaigns` - List campaigns
- `chatwoot_create_campaign` - Create a campaign
- `chatwoot_get_campaign` - Get a campaign
- `chatwoot_update_campaign` - Update a campaign
- `chatwoot_delete_campaign` - Delete a campaign

### Client API contacts

- `chatwoot_client_create_a_contact` - Create a public contact
- `chatwoot_client_get_details_of_a_contact` - Get a public contact
- `chatwoot_client_update_a_contact` - Update a public contact

### Client API conversations

- `chatwoot_client_create_a_conversation` - Create a public conversation
- `chatwoot_client_list_all_contact_conversations` - List a contact's conversations
- `chatwoot_client_get_single_conversation` - Get a public conversation
- `chatwoot_client_resolve_conversation` - Resolve a public conversation
- `chatwoot_client_toggle_typing_status` - Set a contact's typing status
- `chatwoot_client_update_last_seen` - Update a contact's last-seen position

### Client API inbox and messages

- `chatwoot_client_get_details_of_a_inbox` - Get public inbox details
- `chatwoot_client_create_a_message` - Create a public message
- `chatwoot_client_list_all_conversation_messages` - List public messages
- `chatwoot_client_update_a_message` - Update a public message

Client API requests use the configured Chatwoot URL without sending the account API credential. Supply `identifier_hash` when the inbox requires identity validation.

### Platform API

- `chatwoot_platform_list_all_account_users` - List users in an account
- `chatwoot_platform_create_an_account_user` - Add an account user
- `chatwoot_platform_delete_an_account_user` - Remove an account user by required positive `user_id`; requires `confirm_delete: true`. A successful HTTP 200 means the request was accepted and does not prove that a user association existed or was removed.
- `chatwoot_platform_create_an_account` - Create an account
- `chatwoot_platform_get_details_of_an_account` - Get account details
- `chatwoot_platform_update_an_account` - Update an account
- `chatwoot_platform_delete_an_account` - Delete an account
- `chatwoot_platform_list_all_agent_bots` - List agent bots
- `chatwoot_platform_create_an_agent_bot` - Create an agent bot
- `chatwoot_platform_get_details_of_a_single_agent_bot` - Get an agent bot
- `chatwoot_platform_update_an_agent_bot` - Update an agent bot
- `chatwoot_platform_delete_an_agent_bot` - Delete an agent bot
- `chatwoot_platform_create_a_user` - Create a platform user
- `chatwoot_platform_get_details_of_a_user` - Get a platform user
- `chatwoot_platform_update_a_user` - Update a platform user
- `chatwoot_platform_delete_a_user` - Delete a platform user
- `chatwoot_platform_get_sso_url_of_a_user` - Get a platform user's SSO URL
- `chatwoot_platform_post_user_token` - Request a platform user token

Set `CHATWOOT_PLATFORM_APP_TOKEN` to enable these tools. The account-user delete selector is a controller-verified `user_id` query extension omitted from the preserved Swagger snapshot; the tool requires local semantic confirmation and sends no request body. Platform agent bot create and update accept either `avatar_url` or an inline base64 avatar object.

Sensitive token fields are removed from Platform user responses. SSO URL query values are masked, and the generated user token is not returned.

### Reports

- `chatwoot_get_account_reporting_events` - Get account reporting events
- `chatwoot_list_all_conversation_statistics` - Get conversation statistics
- `chatwoot_list_all_conversation_statistics_summary` - Get conversation statistics summary
- `chatwoot_download_conversation_summary` - Download a conversation summary report
- `chatwoot_get_account_conversation_metrics` - Get account conversation metrics
- `chatwoot_get_agent_conversation_metrics` - Get conversation metrics by agent, optionally filtered by user ID
- `chatwoot_get_channel_summary_report` - Get a channel summary report
- `chatwoot_get_inbox_summary_report` - Get an inbox summary report
- `chatwoot_get_agent_summary_report` - Get an agent summary report
- `chatwoot_get_team_summary_report` - Get a team summary report
- `chatwoot_get_first_response_time_distribution` - Get first response time distribution
- `chatwoot_get_inbox_label_matrix` - Get inbox-label matrix
- `chatwoot_get_outgoing_messages_count` - Get outgoing message counts

The V2 account metrics route without a trailing slash and agent metrics route with a trailing slash are distinct documented contracts. The unversioned `GET /accounts/{account_id}/conversations/{conversation_id}/messages` path is not applicable to v4.21.0 because it is absent from the official API routes; it is not registered or duplicated as V1.

### CSAT survey

- `chatwoot_special_get_csat_survey_page` - Get a CSAT survey page response

See [API coverage](docs/api-coverage.md) for every documented operation in Chatwoot v4.21.0, including modules not yet implemented.

## Installation

### Via npm (recommended)

```bash
npx chatwoot-mcp-server
```

Or install globally:

```bash
npm install -g chatwoot-mcp-server
chatwoot-mcp-server
```

### From source

```bash
git clone https://github.com/hugoblanc/chatwoot-mcp.git
cd chatwoot-mcp
npm install
npm run build
```

## Configuration

### Recommended: API Access Token

The simplest method using your Chatwoot API token (no expiration).

**Get your API token:**
1. Log in to your Chatwoot account
2. Click your avatar → Profile Settings
3. Scroll to bottom → Copy your "Access Token"

**Configure `.env`:**
```bash
CHATWOOT_BASE_URL="https://your-chatwoot-instance.com"
CHATWOOT_API_TOKEN="your_api_token_here"
# Optional. Needed only for Platform API tools; this must be a Platform App token.
CHATWOOT_PLATFORM_APP_TOKEN="your_platform_app_token_here"
```

### Alternative: JWT Authentication

Use email/password if API tokens don't work on your instance (requires password for token refresh).

```bash
CHATWOOT_BASE_URL="https://your-chatwoot-instance.com"
CHATWOOT_EMAIL="your@email.com"
CHATWOOT_PASSWORD="your_password"
```

**Note:** JWT tokens expire and require the password for auto-refresh.

### Important for Self-Hosted Instances

If using nginx as reverse proxy (e.g., CapRover), add this to nginx config to support API tokens:

```nginx
server {
    ...
    underscores_in_headers on;  # Required for api_access_token header
    ...
}
```

## Usage

### Using with Claude Code

```bash
claude mcp add chatwoot \
  -e CHATWOOT_BASE_URL="https://your-instance.com" \
  -e CHATWOOT_API_TOKEN="your_token" \
  -- npx chatwoot-mcp-server
```

### Using with Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "chatwoot": {
      "command": "npx",
      "args": ["chatwoot-mcp-server"],
      "env": {
        "CHATWOOT_BASE_URL": "https://your-chatwoot-instance.com",
        "CHATWOOT_API_TOKEN": "your_api_token"
      }
    }
  }
}
```

### Development Mode (from source)

```bash
npm run dev
```

## Example Queries

Once connected, you can ask Claude things like:

- "Show me all open conversations in account 3"
- "What are the details of conversation #123?"
- "List all messages in conversation #456"
- "Send a reply to conversation #789 saying 'Thank you for contacting us!'"
- "Add an internal note to conversation #101 about the customer's issue"

## Testing

Run the mocked suite without reading a project `.env` file or exercising the real integration test:

```bash
DOTENV_CONFIG_PATH=/tmp/chatwoot-mcp-test-absent.env DOTENV_CONFIG_QUIET=true \
CHATWOOT_BASE_URL=https://chatwoot.example.test CHATWOOT_API_TOKEN=synthetic-test-token \
npm test -- --exclude test/chatwoot-client.test.ts
```

Watch mode:
```bash
npm run test:watch
```

## Project Structure

```
chatwoot-mcp-server/
├── src/
│   ├── index.ts                  # Main server entry point
│   ├── constants.ts              # Shared constants
│   ├── chatwoot-types.ts         # Generated OpenAPI types
│   ├── services/
│   │   ├── chatwoot-client.ts    # API client with auth
│   │   ├── chatwoot-auth.ts      # JWT authentication
│   │   ├── token-cache.ts        # JWT token caching
│   │   └── error-handler.ts      # Error handling utilities
│   ├── schemas/
│   │   └── common.ts             # Shared Zod schemas
│   └── tools/
│       ├── conversations.ts      # Conversation tools
│       └── messages.ts           # Message tools
├── test/                         # Integration tests
├── swagger.json                  # Chatwoot OpenAPI spec
└── package.json
```

## Development

### Regenerating Types

If the Chatwoot API changes, regenerate types:

```bash
npm run generate-types
```

### Adding New Tools

1. Create a new file in `src/tools/`
2. Define Zod schemas for input validation
3. Implement the tool function
4. Register the tool in `src/index.ts`

### Building

```bash
npm run build
```

Builds TypeScript to JavaScript in the `dist/` directory.

## Troubleshooting

### API Token Returns 401

If using a self-hosted instance with nginx, ensure `underscores_in_headers on;` is set in your nginx config. This is required because `api_access_token` contains underscores.

### JWT Tokens Expire

If using JWT authentication, tokens expire (typically after 2 weeks). Keep `CHATWOOT_PASSWORD` in `.env` for automatic refresh, or switch to API token authentication.

## Tech Stack

- **TypeScript** - Type-safe development
- **openapi-fetch** - Type-safe API client
- **openapi-typescript** - Generate types from OpenAPI spec
- **Zod** - Runtime input validation
- **@modelcontextprotocol/sdk** - MCP server framework
- **Vitest** - Testing framework

## License

MIT

## Contributing

Contributions are welcome! Additional tools that could be added:

- Contact management (create, update, search)
- Team and agent operations
- Inbox configuration
- Labels and custom attributes
- Reports and analytics
- Bulk operations

## Credits and upstream

This independent fork is based on the original [chatwoot-mcp project by Hugo Blanc](https://github.com/hugoblanc/chatwoot-mcp).

Original source revision: [95a254d](https://github.com/hugoblanc/chatwoot-mcp/commit/95a254d869d844eb80d07849753995fcf0ed3f68). Credit and appreciation go to Hugo Blanc and the original contributors. The original source and its MIT license notices are retained. This fork is maintained independently; it is not an official release of the upstream project.
