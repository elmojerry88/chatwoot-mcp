# AGENTS.md — agents

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/agents](get-account-agents/AGENTS.md)

- Responsabilidade: List Agents in Account
- Nome MCP proposto: `chatwoot_get_account_agents`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: array<agent>; 403 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/agents](add-new-agent-to-account/AGENTS.md)

- Responsabilidade: Add a New Agent
- Nome MCP proposto: `chatwoot_add_new_agent_to_account`
- Entrada: path account_id:integer*; application/json: agent_create_payload
- Respostas: 200 application/json: agent; 403 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/agents/{id}](update-agent-in-account/AGENTS.md)

- Responsabilidade: Update Agent in Account
- Nome MCP proposto: `chatwoot_update_agent_in_account`
- Entrada: path account_id:integer*; path id:integer*; application/json: agent_update_payload
- Respostas: 200 application/json: agent; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/agents/{id}](delete-agent-from-account/AGENTS.md)

- Responsabilidade: Remove an Agent from Account
- Nome MCP proposto: `chatwoot_delete_agent_from_account`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
