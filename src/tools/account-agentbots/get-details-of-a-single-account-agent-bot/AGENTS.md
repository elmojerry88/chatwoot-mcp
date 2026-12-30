# AGENTS.md — Get an agent bot details

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}/agent_bots/{id}`
- Operation ID: `get-details-of-a-single-account-agent-bot`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Get an agent bot details
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_get_details_of_a_single_account_agent_bot`
- Destino: `src/tools/account-agentbots/get-details-of-a-single-account-agent-bot/index.ts`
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

Sem request body declarado.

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

### 404 — The given agent bot ID does not exist in the account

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
