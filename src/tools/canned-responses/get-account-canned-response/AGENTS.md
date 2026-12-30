# AGENTS.md — List all Canned Responses in an Account

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}/canned_responses`
- Operation ID: `get-account-canned-response`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: List all Canned Responses in an Account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_get_account_canned_response`
- Destino: `src/tools/canned-responses/get-account-canned-response/index.ts`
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

Sem request body declarado.

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "type": "array",
  "description": "Array of all canned responses",
  "items": {
    "$ref": "#/components/schemas/canned_response"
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
