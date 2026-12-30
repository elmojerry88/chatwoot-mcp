# AGENTS.md — messages

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages](list-all-messages/AGENTS.md)

- Responsabilidade: Get messages
- Nome MCP existente: `chatwoot_list_messages`
- Entrada: path account_id:integer*; path conversation_id:integer*; query after:integer; query before:integer; sem body
- Respostas: 200 application/json: object; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: existente — preservar.
- A assinatura mantém os argumentos anteriores e envia `after`/`before` quando fornecidos; o resultado MCP inclui os campos de conteúdo e origem documentados.

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages](create-a-new-message-in-a-conversation/AGENTS.md)

- Responsabilidade: Create New Message
- Nome MCP existente: `chatwoot_create_message`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: conversation_message_create_payload; multipart/form-data: object
- Respostas: 200 application/json: generic_id / message; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: existente — preservar.
- A assinatura mantém os argumentos anteriores e aceita os campos JSON documentados. Anexos usam o campo `attachments[]` multipart, fornecido ao MCP como bytes base64 inline; não se aceita caminho local. Campos apenas JSON, como `template_params`, não são combinados com anexos porque o schema multipart não os declara.

### [PATCH /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}](update-message-status/AGENTS.md)

- Responsabilidade: Update message status
- Nome MCP proposto: `chatwoot_update_message_status`
- Entrada: path account_id:integer*; path conversation_id:integer*; path message_id:integer*; application/json: object
- Respostas: 200 application/json: generic_id / message; 401 application/json: bad_request_error; 403 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implementado; mock-testado.

### [DELETE /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}](delete-a-message/AGENTS.md)

- Responsabilidade: Delete a message
- Nome MCP proposto: `chatwoot_delete_a_message`
- Entrada: path account_id:integer*; path conversation_id:integer*; path message_id:integer*; sem body
- Respostas: 200 sem corpo/esquema declarado; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: implementado; mock-testado.
