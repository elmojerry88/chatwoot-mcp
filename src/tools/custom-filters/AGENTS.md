# AGENTS.md — custom-filters

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/custom_filters](list-all-filters/AGENTS.md)

- Responsabilidade: List all custom filters
- Nome MCP proposto: `chatwoot_list_all_filters`
- Entrada: path account_id:integer*; query filter_type:string [conversation, contact, report]; sem body
- Respostas: 200 application/json: array<custom_filter>; 401 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/custom_filters](create-a-custom-filter/AGENTS.md)

- Responsabilidade: Create a custom filter
- Nome MCP proposto: `chatwoot_create_a_custom_filter`
- Entrada: path account_id:integer*; query filter_type:string [conversation, contact, report]; application/json: custom_filter_create_update_payload
- Respostas: 200 application/json: custom_filter; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}](get-details-of-a-single-custom-filter/AGENTS.md)

- Responsabilidade: Get a custom filter details
- Nome MCP proposto: `chatwoot_get_details_of_a_single_custom_filter`
- Entrada: path account_id:integer*; path custom_filter_id:integer*; sem body
- Respostas: 200 application/json: custom_filter; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PATCH /api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}](update-a-custom-filter/AGENTS.md)

- Responsabilidade: Update a custom filter
- Nome MCP proposto: `chatwoot_update_a_custom_filter`
- Entrada: path account_id:integer*; path custom_filter_id:integer*; application/json: custom_filter_create_update_payload
- Respostas: 200 application/json: custom_filter; 401 application/json: bad_request_error
- Estado: pendente.

### [DELETE /api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}](delete-a-custom-filter/AGENTS.md)

- Responsabilidade: Delete a custom filter
- Nome MCP proposto: `chatwoot_delete_a_custom_filter`
- Entrada: path account_id:integer*; path custom_filter_id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
