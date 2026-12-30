# AGENTS.md — Get conversation statistics grouped by agent

## Contrato

- Método e caminho: `GET /api/v2/accounts/{account_id}/summary_reports/agent`
- Operation ID: `get-agent-summary-report`
- Família: application
- Versão HTTP: V2
- Responsabilidade: Get conversation statistics grouped by agent
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_get_agent_summary_report`
- Destino: `src/tools/reports/get-agent-summary-report/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | since | não | string | The timestamp from where report should start (Unix timestamp). |
| query | until | não | string | The timestamp from where report should stop (Unix timestamp). |
| query | business_hours | não | boolean | Whether to calculate metrics using business hours only. |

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
    "name": "business_hours",
    "schema": {
      "type": "boolean"
    },
    "description": "Whether to calculate metrics using business hours only."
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
  "$ref": "#/components/schemas/agent_summary"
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

### #/components/schemas/agent_summary

```json
{
  "type": "array",
  "description": "Agent summary report containing conversation statistics grouped by agent.",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "number",
        "description": "The agent (user) ID"
      },
      "conversations_count": {
        "type": "number",
        "description": "Number of conversations assigned to the agent during the date range"
      },
      "resolved_conversations_count": {
        "type": "number",
        "description": "Number of conversations resolved by the agent during the date range"
      },
      "avg_resolution_time": {
        "type": [
          "number",
          "null"
        ],
        "description": "Average time (in seconds) to resolve conversations. Null if no data available."
      },
      "avg_first_response_time": {
        "type": [
          "number",
          "null"
        ],
        "description": "Average time (in seconds) for the first response. Null if no data available."
      },
      "avg_reply_time": {
        "type": [
          "number",
          "null"
        ],
        "description": "Average time (in seconds) between replies. Null if no data available."
      }
    }
  },
  "example": [
    {
      "id": 1,
      "conversations_count": 150,
      "resolved_conversations_count": 120,
      "avg_resolution_time": 3600,
      "avg_first_response_time": 300,
      "avg_reply_time": 600
    },
    {
      "id": 2,
      "conversations_count": 75,
      "resolved_conversations_count": 60,
      "avg_resolution_time": 1800,
      "avg_first_response_time": 180,
      "avg_reply_time": 420
    }
  ]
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
