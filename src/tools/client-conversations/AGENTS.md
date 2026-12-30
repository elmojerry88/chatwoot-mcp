# AGENTS.md — client-conversations

Família: client. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations](create-a-conversation/AGENTS.md)

- Responsabilidade: Create a conversation
- Nome MCP proposto: `chatwoot_client_create_a_conversation`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; application/json: public_conversation_create_payload
- Respostas: 200 application/json: public_conversation; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations](list-all-contact-conversations/AGENTS.md)

- Responsabilidade: List all conversations
- Nome MCP proposto: `chatwoot_client_list_all_contact_conversations`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; sem body
- Respostas: 200 application/json: array<public_conversation>; 401 application/json: bad_request_error
- Estado: pendente.

### [GET /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}](get-single-conversation/AGENTS.md)

- Responsabilidade: Get a single conversation
- Nome MCP proposto: `chatwoot_client_get_single_conversation`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body
- Respostas: 200 application/json: public_conversation; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_status](resolve-conversation/AGENTS.md)

- Responsabilidade: Resolve a conversation
- Nome MCP proposto: `chatwoot_client_resolve_conversation`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body
- Respostas: 200 application/json: public_conversation; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_typing](toggle-typing-status/AGENTS.md)

- Responsabilidade: Toggle typing status
- Nome MCP proposto: `chatwoot_client_toggle_typing_status`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; query typing_status:string*; application/json: object
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.

### [POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/update_last_seen](update-last-seen/AGENTS.md)

- Responsabilidade: Update last seen and mark messages read
- Nome MCP proposto: `chatwoot_client_update_last_seen`
- Entrada: path inbox_identifier:string*; path contact_identifier:string*; query identifier_hash:string; path conversation_id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
