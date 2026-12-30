# AGENTS.md — canned-responses

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/canned_responses](get-account-canned-response/AGENTS.md)

- Responsabilidade: List all Canned Responses in an Account
- Nome MCP proposto: `chatwoot_get_account_canned_response`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: array<canned_response>; 403 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/canned_responses](add-new-canned-response-to-account/AGENTS.md)

- Responsabilidade: Add a New Canned Response
- Nome MCP proposto: `chatwoot_add_new_canned_response_to_account`
- Entrada: path account_id:integer*; application/json: canned_response_create_update_payload
- Respostas: 200 application/json: canned_response; 403 application/json: bad_request_error; 422 application/json: object / object
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/canned_responses/{id}](update-canned-response-in-account/AGENTS.md)

- Responsabilidade: Update Canned Response in Account
- Nome MCP proposto: `chatwoot_update_canned_response_in_account`
- Entrada: path account_id:integer*; path id:integer*; application/json: canned_response_create_update_payload
- Respostas: 200 application/json: canned_response; 403 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: object / object
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/canned_responses/{id}](delete-canned-response-from-account/AGENTS.md)

- Responsabilidade: Remove a Canned Response from Account
- Nome MCP proposto: `chatwoot_delete_canned_response_from_account`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
