# AGENTS.md — Retry a failed or stalled export

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/data_exports/{id}/retry`
- Operation ID: `dataExportRetry`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Retry a failed or stalled export
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_retry_data_export`
- Destino: `src/tools/contacts/dataexportretry/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | integer |  |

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
    "name": "id",
    "in": "path",
    "required": true,
    "schema": {
      "type": "integer"
    }
  }
]
```

## Corpo do pedido

Sem request body declarado.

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

### 404 — Export unavailable in this account.

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 409 — The account is at capacity or this export cannot be retried.

Formato: `application/json`

```json
{
  "oneOf": [
    {
      "$ref": "#/components/schemas/data_export_capacity_conflict"
    },
    {
      "type": "object",
      "required": [
        "code"
      ],
      "properties": {
        "code": {
          "type": "string",
          "enum": [
            "export_retry_unavailable"
          ]
        }
      }
    }
  ]
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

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
