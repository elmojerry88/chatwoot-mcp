# AGENTS.md — client-contacts

Família: client. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [POST /public/api/v1/inboxes/{inbox_identifier}/contacts](create-a-contact/AGENTS.md)

- Responsabilidade: Create a contact
- Nome MCP proposto: `chatwoot_client_create_a_contact`
- Entrada: path inbox_identifier:string*; application/json: public_contact_create_update_payload
- Respostas: 200 application/json: public_contact; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}](get-details-of-a-contact/AGENTS.md)

- Responsabilidade: Get a contact
- Nome MCP proposto: `chatwoot_client_get_details_of_a_contact`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; sem body
- Respostas: 200 application/json: public_contact; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [PATCH /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}](update-a-contact/AGENTS.md)

- Responsabilidade: Update a contact
- Nome MCP proposto: `chatwoot_client_update_a_contact`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; application/json: public_contact_create_update_payload
- Respostas: 200 application/json: public_contact_record; 401 application/json: bad_request_error
- Estado: pendente.
