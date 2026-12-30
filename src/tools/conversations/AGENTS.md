# AGENTS.md — conversations

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/conversations/meta](conversationlistmeta/AGENTS.md)

- Responsabilidade: Get Conversation Counts
- Nome MCP proposto: `chatwoot_get_conversation_list_metadata`
- Entrada: path account_id:integer*; query status:string [all, open, resolved, pending, snoozed] (default "open"); query q:string; query inbox_id:integer; query team_id:integer; query labels:array<string>; sem body
- Respostas: 200 application/json: object; 400 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/conversations](conversationlist/AGENTS.md)

- Responsabilidade: Conversations List
- Nome MCP existente: `chatwoot_list_conversations`
- Entrada: path account_id:integer*; query assignee_type:string [me, unassigned, all, assigned] (default "all"); query status:string [all, open, resolved, pending, snoozed] (default "open"); query sort_by:string [last_activity_at_asc, last_activity_at_desc, last_message_at_desc, last_message_at_asc, created_at_asc, created_at_desc, priority_asc, priority_desc, waiting_since_asc, waiting_since_desc, priority_desc_created_at_asc, unread] (default "last_activity_at_desc"); query q:string; query inbox_id:integer; query team_id:integer; query labels:array<string>; query page:integer (default 1); sem body
- Respostas: 200 application/json: conversation_list; 400 application/json: bad_request_error
- Estado: existente — preservar.

### [POST /api/v1/accounts/{account_id}/conversations](newconversation/AGENTS.md)

- Responsabilidade: Create New Conversation
- Nome MCP proposto: `chatwoot_create_conversation`
- Entrada: path account_id:integer*; application/json: conversation_create_payload
- Respostas: 200 application/json: object; 403 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/conversations/filter](conversationfilter/AGENTS.md)

- Responsabilidade: Conversations Filter
- Nome MCP proposto: `chatwoot_filter_conversations`
- Entrada: path account_id:integer*; query page:number; query sort_by:string [last_activity_at_asc, last_activity_at_desc, last_message_at_desc, last_message_at_asc, created_at_asc, created_at_desc, priority_asc, priority_desc, waiting_since_asc, waiting_since_desc, priority_desc_created_at_asc, unread] (default "last_activity_at_desc"); application/json: object
- Respostas: 200 application/json: conversation_list; 400 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}](get-details-of-a-conversation/AGENTS.md)

- Responsabilidade: Conversation Details
- Nome MCP existente: `chatwoot_get_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; sem body
- Respostas: 200 application/json: conversation_show; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: existente — preservar.

### [PATCH /api/v1/accounts/{account_id}/conversations/{conversation_id}](update-conversation/AGENTS.md)

- Responsabilidade: Update Conversation
- Nome MCP proposto: `chatwoot_update_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 application/json: conversation; 401 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: object
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_status](toggle-status-of-a-conversation/AGENTS.md)

- Responsabilidade: Toggle Status
- Nome MCP proposto: `chatwoot_toggle_status_of_a_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_priority](toggle-priority-of-a-conversation/AGENTS.md)

- Responsabilidade: Toggle Priority
- Nome MCP proposto: `chatwoot_toggle_priority_of_a_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: object
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_typing_status](toggle-typing-status-of-a-conversation/AGENTS.md)

- Responsabilidade: Toggle Typing Status
- Nome MCP proposto: `chatwoot_toggle_typing_status_of_a_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/update_last_seen](conversationupdatelastseen/AGENTS.md)

- Responsabilidade: Update Last Seen
- Nome MCP proposto: `chatwoot_update_conversation_last_seen`
- Entrada: path account_id:integer*; path conversation_id:integer*; sem body
- Respostas: 200 application/json: conversation_show; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/custom_attributes](update-custom-attributes-of-a-conversation/AGENTS.md)

- Responsabilidade: Update Custom Attributes
- Nome MCP proposto: `chatwoot_update_custom_attributes_of_a_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/destroy_custom_attributes](destroy-custom-attributes-of-a-conversation/AGENTS.md)

- Responsabilidade: Destroy Custom Attributes
- Nome MCP proposto: `chatwoot_destroy_custom_attributes_of_a_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}/labels](list-all-labels-of-a-conversation/AGENTS.md)

- Responsabilidade: List Labels
- Nome MCP proposto: `chatwoot_list_all_labels_of_a_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; sem body
- Respostas: 200 application/json: conversation_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/labels](conversation-add-labels/AGENTS.md)

- Responsabilidade: Add Labels
- Nome MCP proposto: `chatwoot_conversation_add_labels`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 application/json: conversation_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}/reporting_events](get-conversation-reporting-events/AGENTS.md)

- Responsabilidade: Conversation Reporting Events
- Nome MCP proposto: `chatwoot_get_conversation_reporting_events`
- Entrada: path account_id:integer*; path conversation_id:integer*; sem body
- Respostas: 200 application/json: array<reporting_event>; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
