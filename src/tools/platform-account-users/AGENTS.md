# AGENTS.md — platform-account-users

Família: platform. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /platform/api/v1/accounts/{account_id}/account_users](list-all-account-users/AGENTS.md)

- Responsabilidade: List all Account Users
- Nome MCP proposto: `chatwoot_platform_list_all_account_users`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: account_user; 401 application/json: bad_request_error
- Estado: implemented; mock-tested.

### [POST /platform/api/v1/accounts/{account_id}/account_users](create-an-account-user/AGENTS.md)

- Responsabilidade: Create an Account User
- Nome MCP proposto: `chatwoot_platform_create_an_account_user`
- Entrada: path account_id:integer*; application/json: account_user_create_update_payload
- Respostas: 200 application/json: object; 401 application/json: bad_request_error
- Estado: implemented; mock-tested.

### [DELETE /platform/api/v1/accounts/{account_id}/account_users](delete-an-account-user/AGENTS.md)

- Responsabilidade: Delete an Account User
- Nome MCP proposto: `chatwoot_platform_delete_an_account_user`
- Entrada: path account_id:integer*; query user_id:integer* (extensão confirmada no controller oficial v4.21.0, omitida no Swagger); confirmação MCP local confirm_delete:true; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implemented; exige confirmação semântica, usa autenticação Platform e reporta HTTP 200 como pedido aceite sem afirmar que a associação existia ou foi removida.
