# AGENTS.md — webhooks

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/webhooks](list-all-webhooks/AGENTS.md)

- Responsabilidade: List all webhooks
- Nome MCP proposto: `chatwoot_list_all_webhooks`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: array<webhook>; 401 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/webhooks](create-a-webhook/AGENTS.md)

- Responsabilidade: Add a webhook
- Nome MCP proposto: `chatwoot_create_a_webhook`
- Entrada: path account_id:integer*; application/json: webhook_create_update_payload
- Respostas: 200 application/json: webhook; 401 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/webhooks/{webhook_id}](update-a-webhook/AGENTS.md)

- Responsabilidade: Update a webhook object
- Nome MCP proposto: `chatwoot_update_a_webhook`
- Entrada: path account_id:integer*; path webhook_id:integer*; application/json: webhook_create_update_payload
- Respostas: 200 application/json: webhook; 401 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/webhooks/{webhook_id}](delete-a-webhook/AGENTS.md)

- Responsabilidade: Delete a webhook
- Nome MCP proposto: `chatwoot_delete_a_webhook`
- Entrada: path account_id:integer*; path webhook_id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: object; 404 application/json: bad_request_error
- Estado: pendente.
