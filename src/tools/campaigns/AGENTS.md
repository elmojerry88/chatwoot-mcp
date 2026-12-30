# AGENTS.md — campaigns

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/campaigns](list-campaigns/AGENTS.md)

- Responsabilidade: List campaigns
- Nome MCP proposto: `chatwoot_list_campaigns`
- Entrada: path account_id:integer*; sem body
- Respostas: 200 application/json: array<campaign>; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [POST /api/v1/accounts/{account_id}/campaigns](create-campaign/AGENTS.md)

- Responsabilidade: Create a campaign
- Nome MCP proposto: `chatwoot_create_campaign`
- Entrada: path account_id:integer*; application/json: campaign_create_payload
- Respostas: 200 application/json: campaign; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado; 422 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [GET /api/v1/accounts/{account_id}/campaigns/{id}](get-campaign/AGENTS.md)

- Responsabilidade: Get a campaign
- Nome MCP proposto: `chatwoot_get_campaign`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 application/json: campaign; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [PATCH /api/v1/accounts/{account_id}/campaigns/{id}](update-campaign/AGENTS.md)

- Responsabilidade: Update a campaign
- Nome MCP proposto: `chatwoot_update_campaign`
- Entrada: path account_id:integer*; path id:integer*; application/json: campaign_update_payload
- Respostas: 200 application/json: campaign; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado; 422 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.

### [DELETE /api/v1/accounts/{account_id}/campaigns/{id}](delete-campaign/AGENTS.md)

- Responsabilidade: Delete a campaign
- Nome MCP proposto: `chatwoot_delete_campaign`
- Entrada: path account_id:integer*; path id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 sem corpo/esquema declarado; 403 sem corpo/esquema declarado
- Estado: ausente do Swagger local — reconciliar primeiro.
