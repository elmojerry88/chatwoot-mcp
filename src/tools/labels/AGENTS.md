# AGENTS.md — labels

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/labels](list-all-labels/AGENTS.md)

- Responsabilidade: List all labels
- Nome MCP proposto: `chatwoot_list_all_labels`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: object; 401 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/labels](create-a-label/AGENTS.md)

- Responsabilidade: Create a label
- Nome MCP proposto: `chatwoot_create_a_label`
- Entrada: path account_id:integer*; application/json: label_create_update_payload
- Respostas: 200 application/json: label; 401 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/labels/{id}](get-details-of-a-single-label/AGENTS.md)

- Responsabilidade: Get a label
- Nome MCP proposto: `chatwoot_get_details_of_a_single_label`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 application/json: label; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [PATCH /api/v1/accounts/{account_id}/labels/{id}](update-a-label/AGENTS.md)

- Responsabilidade: Update a label
- Nome MCP proposto: `chatwoot_update_a_label`
- Entrada: path account_id:integer*; path id:number*; application/json: label_create_update_payload
- Respostas: 200 application/json: label; 401 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.

### [DELETE /api/v1/accounts/{account_id}/labels/{id}](delete-a-label/AGENTS.md)

- Responsabilidade: Delete a label
- Nome MCP proposto: `chatwoot_delete_a_label`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: ausente do Swagger local — reconciliar primeiro.
