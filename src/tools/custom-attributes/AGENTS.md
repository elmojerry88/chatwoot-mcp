# AGENTS.md — custom-attributes

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/custom_attribute_definitions](get-account-custom-attribute/AGENTS.md)

- Responsabilidade: List all custom attributes in an account
- Nome MCP proposto: `chatwoot_get_account_custom_attribute`
- Entrada: path account_id:integer*; query attribute_model:string [0, 1]*; sem body
- Respostas: 200 application/json: array<custom_attribute>; 403 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/custom_attribute_definitions](add-new-custom-attribute-to-account/AGENTS.md)

- Responsabilidade: Add a new custom attribute
- Nome MCP proposto: `chatwoot_add_new_custom_attribute_to_account`
- Entrada: path account_id:integer*; application/json: custom_attribute_create_update_payload
- Respostas: 200 application/json: custom_attribute; 403 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/custom_attribute_definitions/{id}](get-details-of-a-single-custom-attribute/AGENTS.md)

- Responsabilidade: Get a custom attribute details
- Nome MCP proposto: `chatwoot_get_details_of_a_single_custom_attribute`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: custom_attribute; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/custom_attribute_definitions/{id}](update-custom-attribute-in-account/AGENTS.md)

- Responsabilidade: Update custom attribute in Account
- Nome MCP proposto: `chatwoot_update_custom_attribute_in_account`
- Entrada: path account_id:integer*; path id:integer*; application/json: custom_attribute_create_update_payload
- Respostas: 200 application/json: custom_attribute; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/custom_attribute_definitions/{id}](delete-custom-attribute-from-account/AGENTS.md)

- Responsabilidade: Remove a custom attribute from account
- Nome MCP proposto: `chatwoot_delete_custom_attribute_from_account`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
