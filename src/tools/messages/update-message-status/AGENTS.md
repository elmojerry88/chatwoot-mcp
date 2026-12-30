# AGENTS.md — Update message status

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}`
- Operation ID: `update-message-status`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update message status
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_update_message_status`
- Destino: `src/tools/messages/update-message-status/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | conversation_id | sim | integer | The numeric ID of the conversation |
| path | message_id | sim | integer | The numeric ID of the message |

Esquemas integrais dos parâmetros:
```json
[
  {
    "in": "path",
    "name": "account_id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The numeric ID of the account"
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
    "in": "path",
    "name": "message_id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The numeric ID of the message"
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "type": "object",
  "required": [
    "status"
  ],
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "sent",
        "delivered",
        "read",
        "failed"
      ],
      "description": "The new status of the message"
    },
    "external_error": {
      "type": "string",
      "description": "Error description, stored only when status is failed"
    }
  }
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "allOf": [
    {
      "$ref": "#/components/schemas/generic_id"
    },
    {
      "$ref": "#/components/schemas/message"
    }
  ]
}
```

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 403 — The message does not belong to an API channel inbox

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — The message or conversation does not exist in the account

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

### #/components/schemas/generic_id

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number"
    }
  }
}
```

### #/components/schemas/message

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "The ID of the message"
    },
    "content": {
      "type": "string",
      "description": "The text content of the message"
    },
    "account_id": {
      "type": "number",
      "description": "The ID of the account"
    },
    "inbox_id": {
      "type": "number",
      "description": "The ID of the inbox"
    },
    "conversation_id": {
      "type": "number",
      "description": "The ID of the conversation"
    },
    "message_type": {
      "type": "integer",
      "enum": [
        0,
        1,
        2,
        3
      ],
      "description": "The type of the message"
    },
    "created_at": {
      "type": "integer",
      "description": "The time at which message was created"
    },
    "updated_at": {
      "type": [
        "integer",
        "string"
      ],
      "description": "The time at which message was updated"
    },
    "private": {
      "type": "boolean",
      "description": "The flags which shows whether the message is private or not"
    },
    "status": {
      "type": [
        "string",
        "null"
      ],
      "enum": [
        "sent",
        "delivered",
        "read",
        "failed",
        null
      ],
      "description": "The status of the message"
    },
    "source_id": {
      "type": [
        "string",
        "null"
      ],
      "description": "The source ID of the message"
    },
    "content_type": {
      "type": [
        "string",
        "null"
      ],
      "enum": [
        "text",
        "input_text",
        "input_textarea",
        "input_email",
        "input_select",
        "cards",
        "form",
        "article",
        "incoming_email",
        "input_csat",
        "integrations",
        "sticker",
        "voice_call",
        null
      ],
      "description": "The type of the template message"
    },
    "content_attributes": {
      "type": "object",
      "description": "The content attributes for each content_type"
    },
    "sender_type": {
      "type": [
        "string",
        "null"
      ],
      "enum": [
        "Contact",
        "User",
        "AgentBot",
        "Captain::Assistant",
        null
      ],
      "description": "The type of the sender"
    },
    "sender_id": {
      "type": [
        "number",
        "null"
      ],
      "description": "The ID of the sender"
    },
    "external_source_ids": {
      "type": "object",
      "description": "The external source IDs of the message"
    },
    "additional_attributes": {
      "type": "object",
      "description": "The additional attributes of the message"
    },
    "processed_message_content": {
      "type": [
        "string",
        "null"
      ],
      "description": "The processed message content"
    },
    "sentiment": {
      "type": [
        "object",
        "null"
      ],
      "description": "The sentiment of the message"
    },
    "conversation": {
      "type": [
        "object",
        "null"
      ],
      "description": "The conversation object"
    },
    "attachment": {
      "type": [
        "object",
        "null"
      ],
      "description": "The file object attached to the image"
    },
    "sender": {
      "type": "object",
      "description": "User/Agent/AgentBot object"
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
