# AGENTS.md — help-center

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [POST /api/v1/accounts/{account_id}/portals](add-new-portal-to-account/AGENTS.md)

- Responsabilidade: Add a new portal
- Nome MCP proposto: `chatwoot_add_new_portal_to_account`
- Entrada: path account_id:integer*; application/json: portal_create_update_payload
- Respostas: 200 application/json: portal; 403 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/portals](get-portal/AGENTS.md)

- Responsabilidade: List all portals in an account
- Nome MCP proposto: `chatwoot_get_portal`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: portal; 403 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/portals/{portal_slug}](get-details-of-a-single-portal/AGENTS.md)

- Responsabilidade: Get a portal details
- Nome MCP proposto: `chatwoot_get_details_of_a_single_portal`
- Entrada: path account_id:integer*; path portal_slug:string*; sem body
- Respostas: 200 application/json: portal_item; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [PATCH /api/v1/accounts/{account_id}/portals/{portal_slug}](update-portal-to-account/AGENTS.md)

- Responsabilidade: Update a portal
- Nome MCP proposto: `chatwoot_update_portal_to_account`
- Entrada: path account_id:integer*; path portal_slug:string*; application/json: portal_create_update_payload
- Respostas: 200 application/json: portal_single; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/portals/{portal_slug}/categories](add-new-category-to-account/AGENTS.md)

- Responsabilidade: Add a new category
- Nome MCP proposto: `chatwoot_add_new_category_to_account`
- Entrada: path account_id:integer*; path portal_slug:string*; application/json: category_create_update_payload
- Respostas: 200 application/json: category; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/portals/{portal_slug}/articles](add-new-article-to-account/AGENTS.md)

- Responsabilidade: Add a new article
- Nome MCP proposto: `chatwoot_add_new_article_to_account`
- Entrada: path account_id:integer*; path portal_slug:string*; application/json: article_create_update_payload
- Respostas: 200 application/json: article; 403 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.
