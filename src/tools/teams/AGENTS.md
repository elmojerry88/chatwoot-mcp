# AGENTS.md — teams

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/teams](list-all-teams/AGENTS.md)

- Responsabilidade: List all teams
- Nome MCP proposto: `chatwoot_list_all_teams`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: array<team>; 401 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/teams](create-a-team/AGENTS.md)

- Responsabilidade: Create a team
- Nome MCP proposto: `chatwoot_create_a_team`
- Entrada: path account_id:integer*; application/json: team_create_update_payload
- Respostas: 200 application/json: team; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/teams/{team_id}](get-details-of-a-single-team/AGENTS.md)

- Responsabilidade: Get a team details
- Nome MCP proposto: `chatwoot_get_details_of_a_single_team`
- Entrada: path account_id:integer*; path team_id:integer*; sem body
- Respostas: 200 application/json: team; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/teams/{team_id}](update-a-team/AGENTS.md)

- Responsabilidade: Update a team
- Nome MCP proposto: `chatwoot_update_a_team`
- Entrada: path account_id:integer*; path team_id:integer*; application/json: team_create_update_payload
- Respostas: 200 application/json: team; 401 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/teams/{team_id}](delete-a-team/AGENTS.md)

- Responsabilidade: Delete a team
- Nome MCP proposto: `chatwoot_delete_a_team`
- Entrada: path account_id:integer*; path team_id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/teams/{team_id}/team_members](get-team-members/AGENTS.md)

- Responsabilidade: List Agents in Team
- Nome MCP proposto: `chatwoot_get_team_members`
- Entrada: path account_id:integer*; path team_id:integer*; sem body
- Respostas: 200 application/json: array<agent>; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/teams/{team_id}/team_members](add-new-agent-to-team/AGENTS.md)

- Responsabilidade: Add a New Agent
- Nome MCP proposto: `chatwoot_add_new_agent_to_team`
- Entrada: path account_id:integer*; path team_id:integer*; application/json: object
- Respostas: 200 application/json: array<agent>; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/teams/{team_id}/team_members](update-agents-in-team/AGENTS.md)

- Responsabilidade: Update Agents in Team
- Nome MCP proposto: `chatwoot_update_agents_in_team`
- Entrada: path account_id:integer*; path team_id:integer*; application/json: object
- Respostas: 200 application/json: array<agent>; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/teams/{team_id}/team_members](delete-agent-in-team/AGENTS.md)

- Responsabilidade: Remove an Agent from Team
- Nome MCP proposto: `chatwoot_delete_agent_in_team`
- Entrada: path account_id:integer*; path team_id:integer*; application/json: object
- Respostas: 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: pendente.
