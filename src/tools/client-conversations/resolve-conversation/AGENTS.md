# AGENTS.md — Resolve a conversation

## Contrato

- Método e caminho: `POST /public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_status`
- Operation ID: `resolve-conversation`
- Família: client
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Resolve a conversation
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_client_resolve_conversation`
- Destino: `src/tools/client-conversations/resolve-conversation/index.ts`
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
  }
]
```

## Corpo do pedido

Sem request body declarado.

## Respostas HTTP

### 200 — Conversation resolved successfully

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/public_conversation"
}
```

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

### #/components/schemas/public_contact_record

```json
{
  "type": "object",
  "additionalProperties": true,
  "description": "Full serialized contact record returned when the public API renders a Contact model directly.",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Id of the contact"
    },
    "name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Name of the contact when available"
    },
    "email": {
      "type": [
        "string",
        "null"
      ],
      "description": "Email of the contact"
    },
    "phone_number": {
      "type": [
        "string",
        "null"
      ],
      "description": "Phone number of the contact"
    },
    "identifier": {
      "type": [
        "string",
        "null"
      ],
      "description": "Identifier of the contact"
    },
    "blocked": {
      "type": "boolean",
      "description": "Whether the contact is blocked"
    },
    "additional_attributes": {
      "type": [
        "object",
        "null"
      ],
      "description": "Additional attributes of the contact when present"
    },
    "custom_attributes": {
      "type": [
        "object",
        "null"
      ],
      "description": "Custom attributes of the contact when present"
    },
    "contact_type": {
      "type": [
        "string",
        "null"
      ],
      "description": "Contact type of the contact when available"
    },
    "country_code": {
      "type": [
        "string",
        "null"
      ],
      "description": "Country code of the contact"
    },
    "last_activity_at": {
      "type": [
        "string",
        "null"
      ],
      "description": "Last activity timestamp of the contact in ISO 8601 format"
    },
    "created_at": {
      "type": [
        "string",
        "null"
      ],
      "description": "Created timestamp of the contact in ISO 8601 format"
    },
    "updated_at": {
      "type": [
        "string",
        "null"
      ],
      "description": "Updated timestamp of the contact in ISO 8601 format"
    },
    "last_name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Last name of the contact"
    },
    "middle_name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Middle name of the contact"
    },
    "location": {
      "type": [
        "string",
        "null"
      ],
      "description": "Location of the contact"
    },
    "account_id": {
      "type": "integer",
      "description": "Account id of the contact"
    },
    "company_id": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Company id of the contact"
    },
    "label_list": {
      "type": "array",
      "description": "Labels applied to the contact",
      "items": {
        "type": "string"
      }
    }
  }
}
```

### #/components/schemas/public_conversation

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Id of the conversation"
    },
    "uuid": {
      "type": "string",
      "description": "UUID of the conversation"
    },
    "inbox_id": {
      "type": "integer",
      "description": "The inbox id of the conversation"
    },
    "contact_last_seen_at": {
      "type": "integer",
      "description": "Timestamp of when the contact last seen the conversation (Unix timestamp)"
    },
    "status": {
      "type": "string",
      "enum": [
        "open",
        "resolved",
        "pending",
        "snoozed"
      ],
      "description": "The status of the conversation"
    },
    "agent_last_seen_at": {
      "type": "integer",
      "description": "Timestamp of when the agent last seen the conversation (Unix timestamp)"
    },
    "messages": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/public_message"
      },
      "description": "Messages in the conversation"
    },
    "contact": {
      "$ref": "#/components/schemas/public_contact_record"
    }
  }
}
```

### #/components/schemas/public_message

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Id of the message"
    },
    "content": {
      "type": [
        "string",
        "null"
      ],
      "description": "Text content of the message. Can be null for attachment-only messages."
    },
    "message_type": {
      "type": "integer",
      "description": "Denotes the message type. Possible values: 0 (incoming), 1 (outgoing), 2 (activity), 3 (template)"
    },
    "content_type": {
      "type": "string",
      "description": "Content type of the message"
    },
    "content_attributes": {
      "type": "object",
      "description": "Additional content attributes of the message"
    },
    "created_at": {
      "type": "integer",
      "description": "Created at Unix timestamp of the message"
    },
    "conversation_id": {
      "type": "integer",
      "description": "Display Id of the conversation the message belongs to"
    },
    "attachments": {
      "type": "array",
      "description": "Attachments if any",
      "items": {
        "$ref": "#/components/schemas/public_message_attachment"
      }
    },
    "sender": {
      "$ref": "#/components/schemas/public_message_sender"
    }
  }
}
```

### #/components/schemas/public_message_attachment

```json
{
  "type": "object",
  "additionalProperties": true,
  "description": "Attachment payload. Available fields vary by attachment file_type.",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Id of the attachment"
    },
    "message_id": {
      "type": "integer",
      "description": "Id of the parent message"
    },
    "file_type": {
      "type": "string",
      "enum": [
        "image",
        "audio",
        "video",
        "file",
        "location",
        "fallback",
        "share",
        "story_mention",
        "contact",
        "ig_reel",
        "ig_post",
        "ig_story",
        "embed"
      ],
      "description": "Type of the attached file"
    },
    "account_id": {
      "type": "integer",
      "description": "Id of the account"
    },
    "extension": {
      "type": [
        "string",
        "null"
      ],
      "description": "File extension"
    },
    "data_url": {
      "type": [
        "string",
        "null"
      ],
      "description": "URL of the file. Can be null when an attachment variant has no external URL."
    },
    "thumb_url": {
      "type": "string",
      "description": "URL of the file thumbnail"
    },
    "file_size": {
      "type": "integer",
      "description": "File size in bytes"
    },
    "width": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Width of the attachment when available"
    },
    "height": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Height of the attachment when available"
    },
    "coordinates_lat": {
      "type": "number",
      "description": "Latitude for location attachments"
    },
    "coordinates_long": {
      "type": "number",
      "description": "Longitude for location attachments"
    },
    "fallback_title": {
      "type": [
        "string",
        "null"
      ],
      "description": "Fallback title for location, fallback, and contact attachments when available"
    },
    "meta": {
      "type": "object",
      "description": "Metadata for contact attachments"
    },
    "transcribed_text": {
      "type": "string",
      "description": "Transcribed text for audio attachments"
    }
  }
}
```

### #/components/schemas/public_message_sender

```json
{
  "type": "object",
  "additionalProperties": true,
  "description": "Polymorphic sender payload returned by push_event_data. Available fields vary by sender type.",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Id of the sender"
    },
    "name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Name of the sender when available"
    },
    "avatar_url": {
      "type": "string",
      "description": "Avatar URL of the sender. Present for senders of type user, agent_bot, and captain_assistant. Not present for contact senders (use thumbnail instead)."
    },
    "thumbnail": {
      "type": "string",
      "description": "Avatar/thumbnail URL of the sender. Contact senders use this field; user senders may also include it."
    },
    "type": {
      "type": "string",
      "enum": [
        "contact",
        "user",
        "agent_bot",
        "captain_assistant"
      ],
      "description": "Type of the sender"
    },
    "available_name": {
      "type": [
        "string",
        "null"
      ],
      "description": "Display name for user senders"
    },
    "availability_status": {
      "type": [
        "string",
        "null"
      ],
      "description": "Availability status for user senders"
    },
    "email": {
      "type": [
        "string",
        "null"
      ],
      "description": "Email of the sender when the sender is a contact"
    },
    "phone_number": {
      "type": [
        "string",
        "null"
      ],
      "description": "Phone number of the sender when the sender is a contact"
    },
    "identifier": {
      "type": [
        "string",
        "null"
      ],
      "description": "Identifier of the sender when the sender is a contact"
    },
    "blocked": {
      "type": "boolean",
      "description": "Whether the sender is blocked when the sender is a contact"
    },
    "additional_attributes": {
      "type": [
        "object",
        "null"
      ],
      "description": "Additional attributes when the sender is a contact and available"
    },
    "custom_attributes": {
      "type": [
        "object",
        "null"
      ],
      "description": "Custom attributes when the sender is a contact and available"
    },
    "description": {
      "type": [
        "string",
        "null"
      ],
      "description": "Description when the sender is a captain assistant"
    },
    "created_at": {
      "type": [
        "string",
        "null"
      ],
      "description": "Created timestamp in ISO 8601 format when the sender is a captain assistant"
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
