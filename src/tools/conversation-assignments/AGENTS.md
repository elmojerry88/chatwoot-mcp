# AGENTS.md — conversation-assignments

Família: application. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/assignments](assign-a-conversation/AGENTS.md)

- Responsabilidade: Assign Conversation
- Nome MCP proposto: `chatwoot_assign_a_conversation`
- Entrada: path account_id:integer*; path conversation_id:integer*; application/json: object
- Respostas: 200 application/json: user; 401 application/json: bad_request_error; 404 application/json: bad_request_error
- Estado: pendente.
