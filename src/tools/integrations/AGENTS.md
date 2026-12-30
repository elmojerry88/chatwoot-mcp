# AGENTS.md — integrations

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/integrations/apps](get-details-of-all-integrations/AGENTS.md)

- Responsabilidade: List all the Integrations
- Nome MCP proposto: `chatwoot_get_details_of_all_integrations`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/integrations/hooks](create-an-integration-hook/AGENTS.md)

- Responsabilidade: Create an integration hook
- Nome MCP proposto: `chatwoot_create_an_integration_hook`
- Entrada: path account_id:integer*; application/json: integrations_hook_create_payload
- Respostas: 200 application/json: integrations_hook; 401 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/integrations/hooks/{hook_id}](update-an-integrations-hook/AGENTS.md)

- Responsabilidade: Update an Integration Hook
- Nome MCP proposto: `chatwoot_update_an_integrations_hook`
- Entrada: path account_id:integer*; path hook_id:integer*; application/json: integrations_hook_update_payload
- Respostas: 200 application/json: integrations_hook; 401 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/integrations/hooks/{hook_id}](delete-an-integration-hook/AGENTS.md)

- Responsabilidade: Delete an Integration Hook
- Nome MCP proposto: `chatwoot_delete_an_integration_hook`
- Entrada: path account_id:integer*; path hook_id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
