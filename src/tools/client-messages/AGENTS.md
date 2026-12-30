# AGENTS.md — client-messages

Família: client. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages](create-a-message/AGENTS.md)

- Responsabilidade: Create a message
- Nome MCP proposto: `chatwoot_client_create_a_message`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; application/json: public_message_create_payload
- Respostas: 200 application/json: public_message; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages](list-all-conversation-messages/AGENTS.md)

- Responsabilidade: List all messages
- Nome MCP proposto: `chatwoot_client_list_all_conversation_messages`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body
- Respostas: 200 application/json: array<public_message>; 401 application/json: bad_request_error
- Estado: pendente.

### [PATCH /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages/{message_id}](update-a-message/AGENTS.md)

- Responsabilidade: Update a message
- Nome MCP proposto: `chatwoot_client_update_a_message`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; path message_id:integer*; application/json: public_message_update_payload
- Respostas: 200 application/json: public_message; 401 application/json: bad_request_error
- Estado: pendente.
