# AGENTS.md — Update automation rule in Account

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/automation_rules/{id}`
- Operation ID: `update-automation-rule-in-account`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update automation rule in Account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_update_automation_rule_in_account`
- Destino: `src/tools/automation-rule/update-automation-rule-in-account/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | integer | The ID of the automation rule to be updated. |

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
    "name": "id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The ID of the automation rule to be updated."
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/automation_rule_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/automation_rule"
}
```

### 403 — Access denied

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — Rule not found

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/automation_rule

```json
{
  "type": "object",
  "properties": {
    "payload": {
      "description": "Response payload that contains automation rule(s)",
      "oneOf": [
        {
          "type": "array",
          "description": "Array of automation rules (for listing endpoint)",
          "items": {
            "$ref": "#/components/schemas/automation_rule_item"
          }
        },
        {
          "type": "object",
          "description": "Single automation rule (for show/create/update endpoints)",
          "allOf": [
            {
              "$ref": "#/components/schemas/automation_rule_item"
            }
          ]
        }
      ]
    }
  }
}
```

### #/components/schemas/automation_rule_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Rule name",
      "example": "Add label on message create event"
    },
    "description": {
      "type": "string",
      "description": "The description about the automation and actions",
      "example": "Add label support and sales on message create event if incoming message content contains text help"
    },
    "event_name": {
      "type": "string",
      "enum": [
        "conversation_created",
        "conversation_updated",
        "conversation_resolved",
        "message_created"
      ],
      "example": "message_created",
      "description": "The event when you want to execute the automation actions"
    },
    "active": {
      "type": "boolean",
      "description": "Enable/disable automation rule"
    },
    "actions": {
      "type": "array",
      "description": "Array of actions which you want to perform when condition matches, e.g add label support if message contains content help.",
      "items": {
        "type": "object",
        "example": {
          "action_name": "add_label",
          "action_params": [
            "support"
          ]
        }
      }
    },
    "conditions": {
      "type": "array",
      "description": "Array of conditions on which conversation filter would work, e.g message content contains text help.",
      "items": {
        "type": "object",
        "example": {
          "attribute_key": "content",
          "filter_operator": "contains",
          "query_operator": "OR",
          "values": [
            "help"
          ]
        }
      }
    }
  }
}
```

### #/components/schemas/automation_rule_item

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "The ID of the automation rule"
    },
    "account_id": {
      "type": "integer",
      "description": "Account Id"
    },
    "name": {
      "type": "string",
      "description": "The name of the rule",
      "example": "Add label on message create event"
    },
    "description": {
      "type": "string",
      "description": "Description to give more context about the rule",
      "example": "Add label support and sales on message create event if incoming message content contains text help"
    },
    "event_name": {
      "type": "string",
      "description": "Automation Rule event, on which we call the actions(conversation_created, conversation_updated, message_created)",
      "enum": [
        "conversation_created",
        "conversation_updated",
        "message_created"
      ],
      "example": "message_created"
    },
    "conditions": {
      "type": "array",
      "description": "Array of conditions on which conversation/message filter would work",
      "items": {
        "type": "object",
        "properties": {
          "values": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "attribute_key": {
            "type": "string"
          },
          "query_operator": {
            "type": "string"
          },
          "filter_operator": {
            "type": "string"
          }
        },
        "example": {
          "attribute_key": "content",
          "filter_operator": "contains",
          "values": [
            "help"
          ],
          "query_operator": "and"
        }
      }
    },
    "actions": {
      "type": "array",
      "description": "Array of actions which we perform when condition matches",
      "items": {
        "type": "object",
        "properties": {
          "action_name": {
            "type": "string"
          },
          "action_params": {
            "type": "array",
            "items": {
              "type": "string"
            }
          }
        },
        "example": {
          "action_name": "add_label",
          "action_params": [
            "support",
            "sales"
          ]
        }
      }
    },
    "created_on": {
      "type": "integer",
      "description": "The timestamp when the rule was created"
    },
    "active": {
      "type": "boolean",
      "description": "Enable/disable automation rule"
    }
  }
}
```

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
