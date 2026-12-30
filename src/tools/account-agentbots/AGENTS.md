# AGENTS.md — account-agentbots

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/agent_bots](list-all-account-agent-bots/AGENTS.md)

- Responsabilidade: List all AgentBots
- Nome MCP proposto: `chatwoot_list_all_account_agent_bots`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: array<agent_bot>; 401 application/json: bad_request_error
- Estado: implementado; mock-testado.

### [POST /api/v1/accounts/{account_id}/agent_bots](create-an-account-agent-bot/AGENTS.md)

- Responsabilidade: Create an Agent Bot
- Nome MCP proposto: `chatwoot_create_an_account_agent_bot`
- Entrada: path account_id:integer*; application/json: agent_bot_create_update_payload
- Respostas: 200 application/json: agent_bot; 401 application/json: bad_request_error
- Estado: implementado; mock-testado, incluindo avatar multipart inline.

### [GET /api/v1/accounts/{account_id}/agent_bots/{id}](get-details-of-a-single-account-agent-bot/AGENTS.md)

- Responsabilidade: Get an agent bot details
- Nome MCP proposto: `chatwoot_get_details_of_a_single_account_agent_bot`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: agent_bot; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implementado; mock-testado.

### [PATCH /api/v1/accounts/{account_id}/agent_bots/{id}](update-an-account-agent-bot/AGENTS.md)

- Responsabilidade: Update an agent bot
- Nome MCP proposto: `chatwoot_update_an_account_agent_bot`
- Entrada: path account_id:integer*; path id:integer*; application/json: agent_bot_create_update_payload
- Respostas: 200 application/json: agent_bot; 401 application/json: bad_request_error
- Estado: implementado; mock-testado, incluindo avatar multipart inline.

### [DELETE /api/v1/accounts/{account_id}/agent_bots/{id}](delete-an-account-agent-bot/AGENTS.md)

- Responsabilidade: Delete an AgentBot
- Nome MCP proposto: `chatwoot_delete_an_account_agent_bot`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implementado; mock-testado.
