# AGENTS.md — Create New Conversation

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/conversations`
- Operation ID: `newConversation`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Create New Conversation
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_create_conversation`
- Destino: `src/tools/conversations/newconversation/index.ts`
- Segurança especificada: userBearerAuth OU agentBotBearerAuth OU userApiKey OU agentBotApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |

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
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/conversation_create_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "ID of the conversation"
    },
    "account_id": {
      "type": "number",
      "description": "Account Id"
    },
    "inbox_id": {
      "type": "number",
      "description": "ID of the inbox"
    }
  }
}
```

### 403 — Access denied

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

### #/components/schemas/conversation_create_payload

```json
{
  "type": "object",
  "required": [
    "source_id"
  ],
  "properties": {
    "source_id": {
      "type": "string",
      "description": "Conversation source id",
      "example": "1234567890"
    },
    "inbox_id": {
      "type": "integer",
      "description": "Id of inbox in which the conversation is created <br/> Allowed Inbox Types: Website, Phone, Api, Email",
      "example": 1
    },
    "contact_id": {
      "type": "integer",
      "description": "Contact Id for which conversation is created",
      "example": 1
    },
    "additional_attributes": {
      "type": "object",
      "description": "Lets you specify attributes like browser information",
      "example": {
        "browser": "Chrome",
        "browser_version": "89.0.4389.82",
        "os": "Windows",
        "os_version": "10"
      }
    },
    "custom_attributes": {
      "type": "object",
      "description": "The object to save custom attributes for conversation, accepts custom attributes key and value",
      "example": {
        "attribute_key": "attribute_value",
        "priority_conversation_number": 3
      }
    },
    "status": {
      "type": "string",
      "enum": [
        "open",
        "resolved",
        "pending"
      ],
      "description": "Specify the conversation whether it's pending, open, closed",
      "example": "open"
    },
    "assignee_id": {
      "type": "integer",
      "description": "Agent Id for assigning a conversation to an agent",
      "example": 1
    },
    "team_id": {
      "type": "integer",
      "description": "Team Id for assigning a conversation to a team\\",
      "example": 1
    },
    "snoozed_until": {
      "type": "string",
      "format": "date-time",
      "description": "Snoozed until date time",
      "example": "2030-07-21T17:32:28Z"
    },
    "message": {
      "type": "object",
      "description": "The initial message to be sent to the conversation",
      "required": [
        "content"
      ],
      "properties": {
        "content": {
          "type": "string",
          "description": "The content of the message",
          "example": "Hello, how can I help you?"
        },
        "template_params": {
          "type": "object",
          "description": "The template params for the message in case of whatsapp Channel",
          "properties": {
            "name": {
              "type": "string",
              "description": "Name of the template",
              "example": "sample_issue_resolution"
            },
            "category": {
              "type": "string",
              "description": "Category of the template",
              "example": "UTILITY"
            },
            "language": {
              "type": "string",
              "description": "Language of the template",
              "example": "en_US"
            },
            "processed_params": {
              "type": "object",
              "description": "The processed param values for template variables in template",
              "example": {
                "1": "Chatwoot"
              }
            }
          }
        }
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
