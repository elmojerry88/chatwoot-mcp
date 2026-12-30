# AGENTS.md — platform-accounts

Família: platform. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [POST /platform/api/v1/accounts](create-an-account/AGENTS.md)

- Responsabilidade: Create an Account
- Nome MCP proposto: `chatwoot_platform_create_an_account`
- Entrada: sem parâmetros; application/json: account_create_update_payload
- Respostas: 200 application/json: platform_account; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /platform/api/v1/accounts/{account_id}](get-details-of-an-account/AGENTS.md)

- Responsabilidade: Get an account details
- Nome MCP proposto: `chatwoot_platform_get_details_of_an_account`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: platform_account; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PATCH /platform/api/v1/accounts/{account_id}](update-an-account/AGENTS.md)

- Responsabilidade: Update an account
- Nome MCP proposto: `chatwoot_platform_update_an_account`
- Entrada: path account_id:integer*; application/json: account_create_update_payload
- Respostas: 200 application/json: platform_account; 401 application/json: bad_request_error
- Estado: pendente.

### [DELETE /platform/api/v1/accounts/{account_id}](delete-an-account/AGENTS.md)

- Responsabilidade: Delete an Account
- Nome MCP proposto: `chatwoot_platform_delete_an_account`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
