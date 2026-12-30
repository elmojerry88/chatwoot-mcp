# AGENTS.md — contact-labels

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/contacts/{id}/labels](list-all-labels-of-a-contact/AGENTS.md)

- Responsabilidade: List Labels
- Nome MCP proposto: `chatwoot_list_all_labels_of_a_contact`
- Entrada: path account_id:integer*; path id:number*; sem body
- Respostas: 200 application/json: contact_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /api/v1/accounts/{account_id}/contacts/{id}/labels](contact-add-labels/AGENTS.md)

- Responsabilidade: Add Labels
- Nome MCP proposto: `chatwoot_contact_add_labels`
- Entrada: path account_id:integer*; path id:number*; application/json: object
- Respostas: 200 application/json: contact_labels; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
