# AGENTS.md — Agent Conversation Metrics

## Contrato

- Método e caminho: `GET /api/v2/accounts/{account_id}/reports/conversations/`
- Operation ID: `get-agent-conversation-metrics`
- Família: application
- Versão HTTP: V2
- Responsabilidade: Agent Conversation Metrics
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: implementado; testado com mocks, incluindo rota, query e resposta array
- Ferramenta proposta: `chatwoot_get_agent_conversation_metrics`
- Destino: `src/tools/reports/get-agent-conversation-metrics/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | type | sim | string [agent] | Type of report |
| query | user_id | não | string | The numeric ID of the user |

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
    "name": "type",
    "schema": {
      "type": "string",
      "enum": [
        "agent"
      ]
    },
    "required": true,
    "description": "Type of report"
  },
  {
    "in": "query",
    "name": "user_id",
    "schema": {
      "type": "string"
    },
    "description": "The numeric ID of the user"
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
  "description": "Array of agent based conversation metrics",
  "items": {
    "$ref": "#/components/schemas/agent_conversation_metrics"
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

### 404 — reports not found

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/agent_conversation_metrics

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number"
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string"
    },
    "thumbnail": {
      "type": "string"
    },
    "availability": {
      "type": "string"
    },
    "metric": {
      "type": "object",
      "properties": {
        "open": {
          "type": "number"
        },
        "unattended": {
          "type": "number"
        }
      }
    }
  }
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

**Atenção:** possível alias ou caminho atípico; comparar documentação e operação efetiva antes de criar qualquer ferramenta adicional.
