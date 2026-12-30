# AGENTS.md — Toggle typing status

## Contrato

- Método e caminho: `POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_typing`
- Operation ID: `toggle-typing-status`
- Família: client
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Toggle typing status
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_client_toggle_typing_status`
- Destino: `src/tools/client-conversations/toggle-typing-status/index.ts`
- Segurança especificada: sem esquema declarado — confirmar identidade/permissões da família; não assumir acesso anónimo

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | inbox_identifier | sim | string | The identifier obtained from API inbox channel |
| path | contact_identifier | sim | string | The source id of contact obtained on contact create |
| query | identifier_hash | não | string | HMAC-SHA256 of the contact identifier, signed with the inbox HMAC token. Required when the inbox enforces identity validation. |
| path | conversation_id | sim | integer | The numeric ID of the conversation |
| query | typing_status | sim | string | Typing status, either 'on' or 'off' |

Esquemas integrais dos parâmetros:
```json
[
  {
    "in": "path",
    "name": "inbox_identifier",
    "schema": {
      "type": "string"
    },
    "required": true,
    "description": "The identifier obtained from API inbox channel"
  },
  {
    "in": "path",
    "name": "contact_identifier",
    "schema": {
      "type": "string"
    },
    "required": true,
    "description": "The source id of contact obtained on contact create"
  },
  {
    "in": "query",
    "name": "identifier_hash",
    "schema": {
      "type": "string"
    },
    "required": false,
    "description": "HMAC-SHA256 of the contact identifier, signed with the inbox HMAC token. Required when the inbox enforces identity validation."
  },
  {
    "in": "path",
    "name": "conversation_id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The numeric ID of the conversation"
  },
  {
    "name": "typing_status",
    "in": "query",
    "required": true,
    "schema": {
      "type": "string"
    },
    "description": "Typing status, either 'on' or 'off'"
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "type": "object",
  "properties": {
    "typing_status": {
      "type": "string",
      "enum": [
        "on",
        "off"
      ],
      "description": "The typing status to set",
      "example": "on"
    }
  }
}
```

## Respostas HTTP

### 200 — Typing status toggled successfully

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — Conversation not found

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/bad_request_error

```json
{
  "title": "data",
  "type": "object",
  "properties": {
    "description": {
      "type": "string"
    },
    "errors": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/request_error"
      }
    }
  }
}
```

### #/components/schemas/request_error

```json
{
  "type": "object",
  "properties": {
    "field": {
      "type": "string"
    },
    "message": {
      "type": "string"
    },
    "code": {
      "type": "string"
    }
  }
}
```

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
