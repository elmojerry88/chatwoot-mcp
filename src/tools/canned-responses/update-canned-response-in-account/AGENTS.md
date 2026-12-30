# AGENTS.md — Update Canned Response in Account

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/canned_responses/{id}`
- Operation ID: `update-canned-response-in-account`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update Canned Response in Account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_update_canned_response_in_account`
- Destino: `src/tools/canned-responses/update-canned-response-in-account/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | integer | The ID of the canned response to be updated. |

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
    "description": "The ID of the canned response to be updated."
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/canned_response_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/canned_response"
}
```

### 403 — Access denied

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — Agent not found

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 422 — The request was not saved

Formato: `application/json`

```json
{
  "oneOf": [
    {
      "type": "object",
      "description": "A file id that matches no upload, or a missing canned response field",
      "required": [
        "error"
      ],
      "properties": {
        "error": {
          "type": "string",
          "example": "Invalid attachment"
        }
      }
    },
    {
      "type": "object",
      "description": "A validation error, such as more than 15 files",
      "required": [
        "message",
        "attributes"
      ],
      "properties": {
        "message": {
          "type": "string",
          "example": "Files cannot be more than 15"
        },
        "attributes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "example": [
            "files"
          ]
        }
      }
    }
  ]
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

### #/components/schemas/canned_response

```json
{
  "type": "object",
  "required": [
    "id",
    "account_id",
    "short_code",
    "content",
    "visibility",
    "created_at",
    "updated_at",
    "files"
  ],
  "properties": {
    "id": {
      "type": "integer",
      "description": "ID of the canned response"
    },
    "account_id": {
      "type": "integer",
      "description": "Account Id"
    },
    "short_code": {
      "type": "string",
      "description": "Short Code for quick access of the canned response"
    },
    "content": {
      "type": "string",
      "description": "Message content for canned response"
    },
    "visibility": {
      "type": "string",
      "enum": [
        "shared",
        "personal"
      ],
      "description": "Whether the canned response is shared with the account or personal to the user"
    },
    "created_at": {
      "type": "string",
      "description": "The date and time when the canned response was created"
    },
    "updated_at": {
      "type": "string",
      "description": "The date and time when the canned response was updated"
    },
    "files": {
      "type": "array",
      "description": "Files attached to the canned response",
      "items": {
        "type": "object",
        "required": [
          "signed_id",
          "filename",
          "content_type",
          "byte_size",
          "file_url"
        ],
        "properties": {
          "signed_id": {
            "type": "string",
            "description": "Signed id of the file"
          },
          "filename": {
            "type": "string",
            "description": "Name of the file"
          },
          "content_type": {
            "type": "string",
            "description": "MIME type of the file"
          },
          "byte_size": {
            "type": "integer",
            "description": "Size of the file in bytes"
          },
          "file_url": {
            "type": "string",
            "description": "URL to access the file"
          }
        }
      }
    }
  }
}
```

### #/components/schemas/canned_response_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "content": {
      "type": "string",
      "description": "Message content for canned response",
      "example": "Hello, {{contact.name}}! Welcome to our service."
    },
    "short_code": {
      "type": "string",
      "description": "Short Code for quick access of the canned response",
      "example": "welcome"
    },
    "visibility": {
      "type": "string",
      "enum": [
        "shared",
        "personal"
      ],
      "description": "Who can use the canned response. A shared response is available to everyone in the account, a personal one only to the user who made it personal. New responses are shared unless this is set.",
      "example": "personal"
    },
    "files": {
      "type": "array",
      "description": "Signed ids of the uploaded files to attach, up to 15. The list replaces the files already attached; send an empty list to remove them all, or leave it out to keep them.",
      "maxItems": 15,
      "items": {
        "type": "string"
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
