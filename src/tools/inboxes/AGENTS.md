# AGENTS.md — inboxes

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/branded_email_layout](getaccountbrandedemaillayout/AGENTS.md)

- Responsabilidade: Get account branded email layout
- Nome MCP proposto: `chatwoot_get_account_branded_email_layout`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: branded_email_layout; 401 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [PATCH /api/v1/accounts/{account_id}/branded_email_layout](updateaccountbrandedemaillayout/AGENTS.md)

- Responsabilidade: Update account branded email layout
- Nome MCP proposto: `chatwoot_update_account_branded_email_layout`
- Entrada: path account_id:integer*; application/json: account_branded_email_layout_payload
- Respostas: 200 application/json: branded_email_layout; 401 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/inboxes](listallinboxes/AGENTS.md)

- Responsabilidade: List all inboxes
- Nome MCP proposto: `chatwoot_list_inboxes`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/inboxes](inboxcreation/AGENTS.md)

- Responsabilidade: Create an inbox
- Nome MCP proposto: `chatwoot_create_inbox`
- Entrada: path account_id:integer*; application/json: inbox_create_payload
- Respostas: 200 application/json: inbox; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/inboxes/{id}](getinbox/AGENTS.md)

- Responsabilidade: Get an inbox
- Nome MCP proposto: `chatwoot_get_inbox`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 application/json: inbox; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [PATCH /api/v1/accounts/{account_id}/inboxes/{id}](updateinbox/AGENTS.md)

- Responsabilidade: Update Inbox
- Nome MCP proposto: `chatwoot_update_inbox`
- Entrada: path account_id:integer*; path id:number*; application/json: inbox_update_payload
- Respostas: 200 application/json: inbox; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/inboxes/{id}/message_templates](listwhatsappmessagetemplates/AGENTS.md)

- Responsabilidade: List WhatsApp message templates
- Nome MCP proposto: `chatwoot_list_whatsapp_message_templates`
- Entrada: path account_id:integer*; path id:number*; query name:string; sem body
- Respostas: 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/inboxes/{id}/agent_bot](getinboxagentbot/AGENTS.md)

- Responsabilidade: Show Inbox Agent Bot
- Nome MCP proposto: `chatwoot_get_inbox_agent_bot`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 204 application/json: agent_bot; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/inboxes/{id}/set_agent_bot](updateagentbot/AGENTS.md)

- Responsabilidade: Add or remove agent bot
- Nome MCP proposto: `chatwoot_update_inbox_agent_bot`
- Entrada: path account_id:integer*; path id:number*; application/json: object
- Respostas: 204 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/inbox_members/{inbox_id}](get-inbox-members/AGENTS.md)

- Responsabilidade: List Agents in Inbox
- Nome MCP proposto: `chatwoot_get_inbox_members`
- Entrada: path account_id:integer*; path inbox_id:integer*; sem body
- Respostas: 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/inbox_members](add-new-agent-to-inbox/AGENTS.md)

- Responsabilidade: Add a New Agent
- Nome MCP proposto: `chatwoot_add_new_agent_to_inbox`
- Entrada: path account_id:integer*; application/json: object
- Respostas: 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/inbox_members](update-agents-in-inbox/AGENTS.md)

- Responsabilidade: Update Agents in Inbox
- Nome MCP proposto: `chatwoot_update_agents_in_inbox`
- Entrada: path account_id:integer*; application/json: object
- Respostas: 200 application/json: object; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/inbox_members](delete-agent-in-inbox/AGENTS.md)

- Responsabilidade: Remove an Agent from Inbox
- Nome MCP proposto: `chatwoot_delete_agent_in_inbox`
- Entrada: path account_id:integer*; application/json: object
- Respostas: 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.
