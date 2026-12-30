# AGENTS.md — Toggle Priority

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_priority`
- Operation ID: `toggle-priority-of-a-conversation`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Toggle Priority
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_toggle_priority_of_a_conversation`
- Destino: `src/tools/conversations/toggle-priority-of-a-conversation/index.ts`
- Segurança especificada: userBearerAuth OU agentBotBearerAuth OU userApiKey OU agentBotApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | conversation_id | sim | integer | The numeric ID of the conversation |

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
    "name": "conversation_id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The numeric ID of the conversation"
  }
]
```

## Corpo do pedido

Obrigatório: não declarado/false

### application/json

```json
{
  "type": "object",
  "properties": {
    "priority": {
      "type": [
        "string",
        "null"
      ],
      "enum": [
        "urgent",
        "high",
        "medium",
        "low",
        null
      ],
      "description": "The priority of the conversation. Omit or set to null to clear the priority.",
      "example": "high"
    }
  }
}
```

## Respostas HTTP

### 200 — Success

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — Conversation not found

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 422 — Validation error

Formato: `application/json`

```json
{
  "type": "object",
  "required": [
    "error"
  ],
  "properties": {
    "error": {
      "type": "string"
    }
  }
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
