# AGENTS.md — Create a custom filter

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/custom_filters`
- Operation ID: `create-a-custom-filter`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Create a custom filter
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_create_a_custom_filter`
- Destino: `src/tools/custom-filters/create-a-custom-filter/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | filter_type | não | string [conversation, contact, report] | The type of custom filter |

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
    "name": "filter_type",
    "schema": {
      "type": "string",
      "enum": [
        "conversation",
        "contact",
        "report"
      ]
    },
    "required": false,
    "description": "The type of custom filter"
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/custom_filter_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/custom_filter"
}
```

### 401 — Unauthorized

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

### #/components/schemas/custom_filter

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "The ID of the custom filter"
    },
    "name": {
      "type": "string",
      "description": "The name of the custom filter"
    },
    "type": {
      "type": "string",
      "enum": [
        "conversation",
        "contact",
        "report"
      ],
      "description": "The description about the custom filter"
    },
    "query": {
      "type": "object",
      "description": "A query that needs to be saved as a custom filter"
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "The time at which the custom filter was created"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time",
      "description": "The time at which the custom filter was updated"
    }
  }
}
```

### #/components/schemas/custom_filter_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "The name of the custom filter",
      "example": "My Custom Filter"
    },
    "type": {
      "type": "string",
      "enum": [
        "conversation",
        "contact",
        "report"
      ],
      "description": "The description about the custom filter",
      "example": "conversation"
    },
    "query": {
      "type": "object",
      "description": "A query that needs to be saved as a custom filter",
      "example": {}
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
