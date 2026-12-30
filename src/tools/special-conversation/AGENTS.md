# AGENTS.md — special-conversation

Família: special. Módulo responsável exclusivamente pelas operações abaixo, baseadas no [Swagger oficial v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json). Usar o serviço central, schemas comuns, validação Zod e anotações MCP. Não tocar em outros módulos, no registo central ou nos serviços partilhados sem coordenação. Os ficheiros vazios são destinos, não implementações.

## Operações

### [GET /accounts/{account_id}/conversations/{conversation_id}/messages](getconversationmessages/AGENTS.md)

- Responsabilidade: Get messages from a conversation
- Nome MCP proposto: `chatwoot_special_get_conversation_messages`
- Entrada: path account_id:integer*; path conversation_id:number*; sem body
- Respostas: 200 application/json: conversation_messages
- Estado: validar alias antes de implementar.
