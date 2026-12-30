# AGENTS.md — account

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}](get-account-details/AGENTS.md)

- Responsabilidade: Get account details
- Nome MCP proposto: `chatwoot_get_account_details`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: account_show_response; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [PATCH /api/v1/accounts/{account_id}](update-account/AGENTS.md)

- Responsabilidade: Update account
- Nome MCP proposto: `chatwoot_update_account`
- Entrada: path account_id:integer*; application/json: account_update_payload; application/x-www-form-urlencoded: account_update_payload
- Respostas: 200 application/json: account_detail; 401 application/json: bad_request_error; 404 application/json: bad_request_error; 422 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.
