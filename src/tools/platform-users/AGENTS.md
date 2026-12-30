# AGENTS.md — platform-users

Família: platform. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [POST /platform/api/v1/users](create-a-user/AGENTS.md)

- Responsabilidade: Create a User
- Nome MCP proposto: `chatwoot_platform_create_a_user`
- Entrada: sem parâmetros; application/json: user_create_update_payload
- Respostas: 200 application/json: user; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /platform/api/v1/users/{id}](get-details-of-a-user/AGENTS.md)

- Responsabilidade: Get an user details
- Nome MCP proposto: `chatwoot_platform_get_details_of_a_user`
- Entrada: path id:integer*; sem body
- Respostas: 200 application/json: user; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PATCH /platform/api/v1/users/{id}](update-a-user/AGENTS.md)

- Responsabilidade: Update a user
- Nome MCP proposto: `chatwoot_platform_update_a_user`
- Entrada: path id:integer*; application/json: user_create_update_payload
- Respostas: 200 application/json: user; 401 application/json: bad_request_error
- Estado: pendente.

### [DELETE /platform/api/v1/users/{id}](delete-a-user/AGENTS.md)

- Responsabilidade: Delete a User
- Nome MCP proposto: `chatwoot_platform_delete_a_user`
- Entrada: path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [GET /platform/api/v1/users/{id}/login](get-sso-url-of-a-user/AGENTS.md)

- Responsabilidade: Get User SSO Link
- Nome MCP proposto: `chatwoot_platform_get_sso_url_of_a_user`
- Entrada: path id:integer*; sem body
- Respostas: 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /platform/api/v1/users/{id}/token](post-user-token/AGENTS.md)

- Responsabilidade: Get User Access Token
- Nome MCP proposto: `chatwoot_platform_post_user_token`
- Entrada: path id:integer*; sem body
- Respostas: 200 application/json: object; 401 sem corpo/esquema declarado; 404 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.
