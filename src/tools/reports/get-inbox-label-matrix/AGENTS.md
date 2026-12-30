# AGENTS.md — Get inbox-label matrix report

## Contrato

- Método e caminho: `GET /api/v2/accounts/{account_id}/reports/inbox_label_matrix`
- Operation ID: `get-inbox-label-matrix`
- Família: application
- Versão HTTP: V2
- Responsabilidade: Get inbox-label matrix report
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_get_inbox_label_matrix`
- Destino: `src/tools/reports/get-inbox-label-matrix/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | since | não | string | The timestamp from where report should start (Unix timestamp). |
| query | until | não | string | The timestamp from where report should stop (Unix timestamp). |
| query | inbox_ids | não | array<integer> | Filter by specific inbox IDs. |
| query | label_ids | não | array<integer> | Filter by specific label IDs. |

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
    "in": "query",
    "name": "since",
    "schema": {
      "type": "string"
    },
    "description": "The timestamp from where report should start (Unix timestamp)."
  },
  {
    "in": "query",
    "name": "until",
    "schema": {
      "type": "string"
    },
    "description": "The timestamp from where report should stop (Unix timestamp)."
  },
  {
    "in": "query",
    "name": "inbox_ids",
    "schema": {
      "type": "array",
      "items": {
        "type": "integer"
      }
    },
    "description": "Filter by specific inbox IDs."
  },
  {
    "in": "query",
    "name": "label_ids",
    "schema": {
      "type": "array",
      "items": {
        "type": "integer"
      }
    },
    "description": "Filter by specific label IDs."
  }
]
```

## Corpo do pedido

Sem request body declarado.

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/inbox_label_matrix"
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

### #/components/schemas/inbox_label_matrix

```json
{
  "type": "object",
  "description": "Inbox-label matrix report showing the count of conversations for each inbox-label combination.",
  "properties": {
    "inboxes": {
      "type": "array",
      "description": "List of inboxes included in the report",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "number",
            "description": "The inbox ID"
          },
          "name": {
            "type": "string",
            "description": "The inbox name"
          }
        }
      }
    },
    "labels": {
      "type": "array",
      "description": "List of labels included in the report",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "number",
            "description": "The label ID"
          },
          "title": {
            "type": "string",
            "description": "The label title"
          }
        }
      }
    },
    "matrix": {
      "type": "array",
      "description": "2D array where matrix[i][j] represents the count of conversations in inboxes[i] with labels[j]",
      "items": {
        "type": "array",
        "items": {
          "type": "number"
        }
      }
    }
  },
  "example": {
    "inboxes": [
      {
        "id": 1,
        "name": "Website Chat"
      },
      {
        "id": 2,
        "name": "Email Support"
      }
    ],
    "labels": [
      {
        "id": 1,
        "title": "bug"
      },
      {
        "id": 2,
        "title": "feature-request"
      },
      {
        "id": 3,
        "title": "urgent"
      }
    ],
    "matrix": [
      [
        10,
        5,
        3
      ],
      [
        8,
        12,
        2
      ]
    ]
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
