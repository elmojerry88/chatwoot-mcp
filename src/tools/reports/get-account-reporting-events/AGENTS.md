# AGENTS.md — Account Reporting Events

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}/reporting_events`
- Operation ID: `get-account-reporting-events`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Account Reporting Events
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_get_account_reporting_events`
- Destino: `src/tools/reports/get-account-reporting-events/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | page | não | integer (default 1) | The page parameter |
| query | since | não | string | The timestamp from where events should start (Unix timestamp in seconds) |
| query | until | não | string | The timestamp from where events should stop (Unix timestamp in seconds) |
| query | inbox_id | não | number | Filter events by inbox ID |
| query | user_id | não | number | Filter events by user/agent ID |
| query | name | não | string | Filter events by event name (e.g., first_response, resolution, reply_time) |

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
    "name": "page",
    "schema": {
      "type": "integer",
      "default": 1
    },
    "required": false,
    "description": "The page parameter"
  },
  {
    "in": "query",
    "name": "since",
    "schema": {
      "type": "string"
    },
    "description": "The timestamp from where events should start (Unix timestamp in seconds)"
  },
  {
    "in": "query",
    "name": "until",
    "schema": {
      "type": "string"
    },
    "description": "The timestamp from where events should stop (Unix timestamp in seconds)"
  },
  {
    "in": "query",
    "name": "inbox_id",
    "schema": {
      "type": "number"
    },
    "description": "Filter events by inbox ID"
  },
  {
    "in": "query",
    "name": "user_id",
    "schema": {
      "type": "number"
    },
    "description": "Filter events by user/agent ID"
  },
  {
    "in": "query",
    "name": "name",
    "schema": {
      "type": "string"
    },
    "description": "Filter events by event name (e.g., first_response, resolution, reply_time)"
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
  "$ref": "#/components/schemas/reporting_events_list_response"
}
```

### 403 — Access denied - Only administrators can access this endpoint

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

### #/components/schemas/reporting_event

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "ID of the reporting event"
    },
    "name": {
      "type": "string",
      "description": "Name of the event (e.g., first_response, resolution, reply_time)"
    },
    "value": {
      "type": "number",
      "format": "double",
      "description": "Value of the metric in seconds"
    },
    "value_in_business_hours": {
      "type": "number",
      "format": "double",
      "description": "Value of the metric in seconds, calculated only for business hours"
    },
    "event_start_time": {
      "type": "string",
      "format": "date-time",
      "description": "The timestamp when the event started"
    },
    "event_end_time": {
      "type": "string",
      "format": "date-time",
      "description": "The timestamp when the event ended"
    },
    "account_id": {
      "type": "number",
      "description": "ID of the account"
    },
    "conversation_id": {
      "type": [
        "number",
        "null"
      ],
      "description": "ID of the conversation"
    },
    "inbox_id": {
      "type": [
        "number",
        "null"
      ],
      "description": "ID of the inbox"
    },
    "user_id": {
      "type": [
        "number",
        "null"
      ],
      "description": "ID of the user/agent"
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "The timestamp when the reporting event was created"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time",
      "description": "The timestamp when the reporting event was last updated"
    }
  }
}
```

### #/components/schemas/reporting_event_meta

```json
{
  "type": "object",
  "properties": {
    "count": {
      "type": "integer",
      "description": "Total number of reporting events"
    },
    "current_page": {
      "type": "integer",
      "description": "Current page number"
    },
    "total_pages": {
      "type": "integer",
      "description": "Total number of pages"
    }
  }
}
```

### #/components/schemas/reporting_events_list_response

```json
{
  "type": "object",
  "properties": {
    "meta": {
      "$ref": "#/components/schemas/reporting_event_meta"
    },
    "payload": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/reporting_event"
      },
      "description": "List of reporting events"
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
