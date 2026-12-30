# AGENTS.md — client-inbox

Família: client. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /public/api/v1/inboxes/{inbox_identifier}](get-details-of-a-inbox/AGENTS.md)

- Responsabilidade: Inbox details
- Nome MCP proposto: `chatwoot_client_get_details_of_a_inbox`
- Entrada: path inbox_identifier:string*; sem body
- Respostas: 200 application/json: public_inbox; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
