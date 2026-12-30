# AGENTS.md — Create a data export

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/data_exports`
- Operation ID: `contactExportCreate`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Create a data export
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_create_contact_export`
- Destino: `src/tools/contacts/contactexportcreate/index.ts`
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

Obrigatório: não declarado/false

### application/json

```json
{
  "oneOf": [
    {
      "$ref": "#/components/schemas/contact_export_options"
    },
    {
      "$ref": "#/components/schemas/conversation_export_options"
    }
  ]
}
```

## Respostas HTTP

### 200 — Export entry.

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/data_export"
}
```

### 401 — Authentication or export permission required.

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 409 — Both account export slots are occupied.

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/data_export_capacity_conflict"
}
```

### 422 — Invalid export options.

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/contact_export_options

```json
{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "data_type": {
      "type": "string",
      "enum": [
        "contacts"
      ]
    },
    "column_names": {
      "type": "array",
      "description": "Contact column names to export. Omitted or empty uses the default columns.",
      "items": {
        "type": "string"
      },
      "default": [
        "id",
        "name",
        "email",
        "phone_number",
        "labels"
      ]
    },
    "payload": {
      "type": "array",
      "description": "Contact filters, using the same format as POST /contacts/filter. A non-empty payload takes precedence over label.",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "attribute_key",
          "filter_operator",
          "values"
        ],
        "properties": {
          "attribute_key": {
            "type": "string"
          },
          "attribute_model": {
            "type": [
              "string",
              "null"
            ]
          },
          "filter_operator": {
            "type": "string"
          },
          "query_operator": {
            "type": [
              "string",
              "null"
            ]
          },
          "custom_attribute_type": {
            "type": [
              "string",
              "null"
            ]
          },
          "values": {
            "type": "array",
            "description": "Values must match the selected attribute and operator; text attributes require strings.",
            "items": {
              "type": [
                "string",
                "number",
                "boolean"
              ]
            }
          },
          "timezone": {
            "type": "string",
            "description": "IANA timezone for date filters. Omit to use UTC."
          }
        }
      }
    },
    "label": {
      "type": "string",
      "description": "An existing account label to select contacts when payload is absent or empty. Empty selects all resolved contacts."
    },
    "scope_name": {
      "type": "string",
      "description": "Display name for the selection. Does not filter contacts."
    }
  }
}
```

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

### #/components/schemas/data_export

```json
{
  "type": "object",
  "required": [
    "id",
    "name",
    "data_type",
    "status",
    "export_options",
    "processed_records",
    "downloadable"
  ],
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string",
      "example": "Conversations - 2026-11-09"
    },
    "data_type": {
      "type": "string",
      "enum": [
        "contacts",
        "conversations"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "pending",
        "processing",
        "completed",
        "failed"
      ]
    },
    "export_options": {
      "type": "object",
      "description": "Validated body options with default columns filled in and duplicate columns removed."
    },
    "processed_records": {
      "type": "integer"
    },
    "total_records": {
      "type": [
        "integer",
        "null"
      ]
    },
    "error_message": {
      "type": [
        "string",
        "null"
      ]
    },
    "initiated_by": {
      "type": [
        "object",
        "null"
      ],
      "properties": {
        "id": {
          "type": "integer"
        },
        "name": {
          "type": "string"
        },
        "email": {
          "type": "string"
        }
      }
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time"
    },
    "started_at": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time"
    },
    "completed_at": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time"
    },
    "artifacts_expired_at": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time"
    },
    "stalled": {
      "type": "boolean"
    },
    "downloadable": {
      "type": "boolean"
    },
    "can_rerun": {
      "type": "boolean",
      "deprecated": true,
      "description": "Whether the legacy contact rerun endpoint can start a new export from this entry."
    },
    "file_format": {
      "type": "string",
      "enum": [
        "csv",
        "zip"
      ]
    },
    "can_retry": {
      "type": "boolean"
    },
    "expires_at": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time"
    }
  }
}
```

### #/components/schemas/data_export_capacity_conflict

```json
{
  "allOf": [
    {
      "$ref": "#/components/schemas/data_export_page"
    },
    {
      "type": "object",
      "required": [
        "code",
        "capacity"
      ],
      "properties": {
        "code": {
          "type": "string",
          "enum": [
            "export_limit_reached"
          ]
        }
      }
    }
  ]
}
```

### #/components/schemas/data_export_page

```json
{
  "type": "object",
  "required": [
    "payload",
    "has_more"
  ],
  "properties": {
    "payload": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/data_export"
      }
    },
    "has_more": {
      "type": "boolean"
    },
    "capacity": {
      "type": "object",
      "required": [
        "limit",
        "in_use"
      ],
      "properties": {
        "limit": {
          "type": "integer"
        },
        "in_use": {
          "type": "integer"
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
