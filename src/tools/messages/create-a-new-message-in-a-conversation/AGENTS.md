# AGENTS.md — Create New Message

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages`
- Operation ID: `create-a-new-message-in-a-conversation`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Create New Message
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: existente — preservar
- A ferramenta existente expõe os campos JSON documentados e anexos multipart com `{ filename, content_type, data_base64 }` inline; caminhos locais não são lidos. O limite é 10 MiB por mensagem.
- Ferramenta existente: `chatwoot_create_message`
- Destino: `src/tools/messages.ts`
- Segurança especificada: userBearerAuth OU agentBotBearerAuth OU userApiKey OU agentBotApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | conversation_id | sim | integer | The numeric ID of the conversation |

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
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/conversation_message_create_payload"
}
```
### multipart/form-data

```json
{
  "type": "object",
  "description": "Form data payload for creating a message with file attachments.",
  "example": {
    "content": "Here is the screenshot",
    "message_type": "outgoing",
    "private": false,
    "attachments[]": [
      "screenshot.png"
    ]
  },
  "properties": {
    "content": {
      "type": "string",
      "description": "The content of the message",
      "example": "Here is the screenshot"
    },
    "message_type": {
      "type": "string",
      "enum": [
        "outgoing",
        "incoming"
      ],
      "description": "The type of the message",
      "example": "outgoing"
    },
    "private": {
      "type": "boolean",
      "description": "Flag to identify if it is a private note",
      "example": false
    },
    "content_type": {
      "type": "string",
      "enum": [
        "text",
        "input_email",
        "cards",
        "input_select",
        "form",
        "article"
      ],
      "description": "Content type of the message",
      "example": "text"
    },
    "content_attributes": {
      "type": "object",
      "description": "Attributes based on the content type",
      "example": {}
    },
    "attachments[]": {
      "type": "array",
      "description": "Files to attach to the message",
      "items": {
        "type": "string",
        "format": "binary"
      }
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

### 403 — Access denied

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

### #/components/schemas/conversation_message_create_payload

```json
{
  "type": "object",
  "required": [
    "content"
  ],
  "properties": {
    "content": {
      "type": "string",
      "description": "The content of the message",
      "example": "Hello, how can I help you?"
    },
    "message_type": {
      "type": "string",
      "enum": [
        "outgoing",
        "incoming"
      ],
      "description": "The type of the message",
      "example": "outgoing"
    },
    "private": {
      "type": "boolean",
      "description": "Flag to identify if it is a private note",
      "example": false
    },
    "content_type": {
      "type": "string",
      "enum": [
        "text",
        "input_email",
        "cards",
        "input_select",
        "form",
        "article"
      ],
      "description": "Content type of the message",
      "example": "text"
    },
    "content_attributes": {
      "type": "object",
      "description": "Attributes based on the content type. For `input_select`, provide an `items` array with\n`title`, `value`, and optional `description`. WhatsApp list messages use `description`\nas the row subtitle when present.\n\nFor replies, set `in_reply_to` to a Chatwoot message ID in this conversation,\nor `in_reply_to_external_id` to its `source_id`.\n",
      "example": {
        "items": [
          {
            "title": "Option 1",
            "value": "option_1",
            "description": "Optional WhatsApp list row subtitle"
          }
        ]
      }
    },
    "source_id": {
      "type": "string",
      "description": "External message ID, returned as `source_id`. Use it with\n`content_attributes.in_reply_to_external_id` to reference this message in a reply.\n",
      "example": "external-message-123"
    },
    "sender_type": {
      "type": "string",
      "enum": [
        "AgentBot"
      ],
      "description": "Use `AgentBot` with `sender_id` to send an outgoing message as that bot.\n",
      "example": "AgentBot"
    },
    "sender_id": {
      "type": "integer",
      "description": "Agent bot ID when `sender_type` is `AgentBot`.",
      "example": 1
    },
    "echo_id": {
      "type": "string",
      "description": "Client-generated ID returned in the response and real-time event to match an optimistic message.\n",
      "example": "client-message-123"
    },
    "campaign_id": {
      "type": "integer",
      "description": "The campaign id to which the message belongs",
      "example": 1
    },
    "template_params": {
      "type": "object",
      "description": "WhatsApp template parameters for sending structured messages",
      "required": [
        "name",
        "category",
        "language",
        "processed_params"
      ],
      "properties": {
        "name": {
          "type": "string",
          "description": "Name of the WhatsApp template (must be approved in WhatsApp Business Manager)",
          "example": "purchase_receipt"
        },
        "category": {
          "type": "string",
          "enum": [
            "UTILITY",
            "MARKETING",
            "SHIPPING_UPDATE",
            "TICKET_UPDATE",
            "ISSUE_RESOLUTION"
          ],
          "description": "Category of the template",
          "example": "UTILITY"
        },
        "language": {
          "type": "string",
          "description": "Language code of the template (BCP 47 format)",
          "example": "en_US"
        },
        "content_mode": {
          "type": "string",
          "enum": [
            "raw_template",
            "rendered"
          ],
          "default": "rendered",
          "description": "Format of the top-level `content` field. Existing clients may send rendered\ncontent or omit this field. Set this to `raw_template` only when `content`\ncontains the original template body placeholders.\n"
        },
        "processed_params": {
          "type": "object",
          "description": "Processed template parameters organized by component type",
          "properties": {
            "body": {
              "type": "object",
              "description": "Body component parameters with variable placeholders",
              "additionalProperties": {
                "type": "string"
              },
              "example": {
                "1": "Visa",
                "2": "Nike",
                "3": "Bill"
              }
            },
            "header": {
              "type": "object",
              "description": "Header component parameters for media templates",
              "properties": {
                "media_url": {
                  "type": "string",
                  "format": "uri",
                  "description": "Publicly accessible URL for IMAGE, VIDEO, or DOCUMENT headers",
                  "example": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                },
                "media_type": {
                  "type": "string",
                  "enum": [
                    "image",
                    "video",
                    "document"
                  ],
                  "description": "Type of media for the header",
                  "example": "document"
                }
              }
            },
            "buttons": {
              "type": "array",
              "description": "Button component parameters for interactive templates",
              "items": {
                "type": "object",
                "properties": {
                  "type": {
                    "type": "string",
                    "enum": [
                      "url",
                      "copy_code"
                    ],
                    "description": "Type of button parameter"
                  },
                  "parameter": {
                    "type": "string",
                    "description": "Dynamic parameter value for the button",
                    "example": "SSFSDFSD"
                  }
                }
              }
            }
          }
        }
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
