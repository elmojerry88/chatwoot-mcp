# AGENTS.md — Update an agent bot

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/agent_bots/{id}`
- Operation ID: `update-an-account-agent-bot`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update an agent bot
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: implementado e mock-testado; inclui upload de avatar por bytes inline
- Ferramenta proposta: `chatwoot_update_an_account_agent_bot`
- Destino: `src/tools/account-agentbots/update-an-account-agent-bot/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | integer | The ID of the agentbot to be updated |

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
    "description": "The ID of the agentbot to be updated"
  }
]
```

## Corpo do pedido

Para `avatar` binário, envie `{ filename, content_type, data_base64 }`; o servidor constrói multipart sem ler paths locais. `avatar` e `avatar_url` são alternativas mutuamente exclusivas.

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/agent_bot_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/agent_bot"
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

### #/components/schemas/agent_bot

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "ID of the agent bot"
    },
    "name": {
      "type": "string",
      "description": "The name of the agent bot"
    },
    "description": {
      "type": "string",
      "description": "The description about the agent bot"
    },
    "thumbnail": {
      "type": "string",
      "description": "The thumbnail of the agent bot"
    },
    "outgoing_url": {
      "type": "string",
      "description": "The webhook URL for the bot"
    },
    "bot_type": {
      "type": "string",
      "description": "The type of the bot"
    },
    "bot_config": {
      "type": "object",
      "description": "The configuration of the bot"
    },
    "account_id": {
      "type": "number",
      "description": "Account ID if it's an account specific bot"
    },
    "access_token": {
      "type": "string",
      "description": "The access token for the bot"
    },
    "system_bot": {
      "type": "boolean",
      "description": "Whether the bot is a system bot"
    }
  }
}
```

### #/components/schemas/agent_bot_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "The name of the agent bot",
      "example": "My Agent Bot"
    },
    "description": {
      "type": "string",
      "description": "The description of the agent bot",
      "example": "This is a sample agent bot"
    },
    "outgoing_url": {
      "type": "string",
      "description": "The webhook URL for the bot",
      "example": "https://example.com/webhook"
    },
    "avatar": {
      "type": "string",
      "format": "binary",
      "description": "Send the form data with the avatar image binary or use the avatar_url"
    },
    "avatar_url": {
      "type": "string",
      "description": "The url to a jpeg, png file for the agent bot avatar",
      "example": "https://example.com/avatar.png"
    },
    "bot_type": {
      "type": "integer",
      "description": "The type of the bot (0 for webhook)",
      "example": 0
    },
    "bot_config": {
      "type": "object",
      "description": "The configuration for the bot",
      "example": {}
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
