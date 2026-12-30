# AGENTS.md — Preview conversation export

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/data_exports/preview`
- Operation ID: `conversationExportPreview`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Preview conversation export
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_preview_conversation_export`
- Destino: `src/tools/contacts/conversationexportpreview/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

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
  "$ref": "#/components/schemas/conversation_export_options"
}
```

## Respostas HTTP

### 200 — Up to five matches in descending conversation ID order, as in the export file.

Formato: `application/json`

```json
{
  "type": "object",
  "required": [
    "rows",
    "file_format"
  ],
  "properties": {
    "file_format": {
      "enum": [
        "csv",
        "zip"
      ]
    },
    "rows": {
      "type": "array",
      "maxItems": 5,
      "items": {
        "type": "object"
      }
    }
  }
}
```

### 401 — Authentication or export permission required.

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 422 — Invalid export options.

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/conversation_export_options

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "data_type"
  ],
  "properties": {
    "data_type": {
      "type": "string",
      "enum": [
        "conversations"
      ]
    },
    "columns": {
      "type": "array",
      "minItems": 1,
      "uniqueItems": true,
      "description": "Ordered columns. The first must be conversation_display_id. Captain and SLA fields require the corresponding account feature.",
      "items": {
        "type": "string",
        "enum": [
          "conversation_display_id",
          "created_at",
          "last_activity_at",
          "last_resolved_at",
          "inbox_name",
          "team_name",
          "assignee_name",
          "contact_name",
          "status",
          "priority",
          "labels",
          "contact_id",
          "channel",
          "contact_phone_number",
          "contact_email",
          "contact_country",
          "first_reply_at",
          "first_response_time_seconds",
          "resolution_time_seconds",
          "avg_next_response_time_seconds",
          "last_captain_handoff_at",
          "sla_policy_name",
          "sla_status"
        ]
      }
    },
    "include_message_history": {
      "type": "boolean",
      "default": false
    },
    "filters": {
      "type": "object",
      "additionalProperties": false,
      "description": "Combine fields with AND, choices inside a field with OR. Use none for an unset optional choice. Creation date bounds are UTC.",
      "properties": {
        "created_at": {
          "type": "object",
          "minProperties": 1,
          "additionalProperties": false,
          "properties": {
            "gte": {
              "type": "string",
              "format": "date-time",
              "pattern": "Z$"
            },
            "lt": {
              "type": "string",
              "format": "date-time",
              "pattern": "Z$"
            }
          }
        },
        "inbox_ids": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "integer",
            "minimum": 1
          }
        },
        "assignee_ids": {
          "type": "array",
          "minItems": 1,
          "items": {
            "oneOf": [
              {
                "type": "integer",
                "minimum": 1
              },
              {
                "type": "string",
                "enum": [
                  "none"
                ]
              }
            ]
          }
        },
        "team_ids": {
          "type": "array",
          "minItems": 1,
          "items": {
            "oneOf": [
              {
                "type": "integer",
                "minimum": 1
              },
              {
                "type": "string",
                "enum": [
                  "none"
                ]
              }
            ]
          }
        },
        "label_ids": {
          "type": "array",
          "minItems": 1,
          "items": {
            "oneOf": [
              {
                "type": "integer",
                "minimum": 1
              },
              {
                "type": "string",
                "enum": [
                  "none"
                ]
              }
            ]
          }
        },
        "statuses": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "string",
            "enum": [
              "open",
              "resolved",
              "pending",
              "snoozed"
            ]
          }
        },
        "priorities": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "string",
            "enum": [
              "urgent",
              "high",
              "medium",
              "low",
              "none"
            ]
          }
        }
      }
    }
  }
}
```

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
