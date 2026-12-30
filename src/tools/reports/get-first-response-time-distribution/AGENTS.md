# AGENTS.md — Get first response time distribution by channel

## Contrato

- Método e caminho: `GET /api/v2/accounts/{account_id}/reports/first_response_time_distribution`
- Operation ID: `get-first-response-time-distribution`
- Família: application
- Versão HTTP: V2
- Responsabilidade: Get first response time distribution by channel
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_get_first_response_time_distribution`
- Destino: `src/tools/reports/get-first-response-time-distribution/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | since | não | string | The timestamp from where report should start (Unix timestamp). |
| query | until | não | string | The timestamp from where report should stop (Unix timestamp). |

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
  "$ref": "#/components/schemas/first_response_time_distribution"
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

### #/components/schemas/first_response_time_distribution

```json
{
  "type": "object",
  "description": "First response time distribution report grouped by channel type. Shows the count of conversations with first response times in different time buckets.",
  "additionalProperties": {
    "type": "object",
    "description": "First response time distribution for a specific channel type (e.g., Channel::WebWidget, Channel::Api)",
    "properties": {
      "0-1h": {
        "type": "number",
        "description": "Number of conversations with first response time less than 1 hour"
      },
      "1-4h": {
        "type": "number",
        "description": "Number of conversations with first response time between 1-4 hours"
      },
      "4-8h": {
        "type": "number",
        "description": "Number of conversations with first response time between 4-8 hours"
      },
      "8-24h": {
        "type": "number",
        "description": "Number of conversations with first response time between 8-24 hours"
      },
      "24h+": {
        "type": "number",
        "description": "Number of conversations with first response time greater than 24 hours"
      }
    }
  },
  "example": {
    "Channel::WebWidget": {
      "0-1h": 150,
      "1-4h": 80,
      "4-8h": 45,
      "8-24h": 30,
      "24h+": 15
    },
    "Channel::Api": {
      "0-1h": 75,
      "1-4h": 40,
      "4-8h": 20,
      "8-24h": 10,
      "24h+": 5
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
