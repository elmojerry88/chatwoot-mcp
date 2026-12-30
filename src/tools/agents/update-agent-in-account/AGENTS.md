# AGENTS.md — Update Agent in Account

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/agents/{id}`
- Operation ID: `update-agent-in-account`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update Agent in Account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_update_agent_in_account`
- Destino: `src/tools/agents/update-agent-in-account/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | integer | The ID of the agent to be updated. |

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
    "description": "The ID of the agent to be updated."
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/agent_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/agent"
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

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/agent

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "account_id": {
      "type": "integer"
    },
    "availability_status": {
      "type": "string",
      "enum": [
        "online",
        "busy",
        "offline"
      ],
      "readOnly": true,
      "description": "The effective availability status of the agent, derived from the configured availability, auto-offline setting, and current presence. To update an agent's configured availability, use the availability field in create or update requests."
    },
    "auto_offline": {
      "type": "boolean",
      "description": "Whether the agent is automatically marked offline when they are away."
    },
    "confirmed": {
      "type": "boolean",
      "description": "Whether the agent has confirmed their email address."
    },
    "email": {
      "type": "string",
      "description": "The email of the agent"
    },
    "available_name": {
      "type": "string",
      "description": "The available name of the agent"
    },
    "name": {
      "type": "string",
      "description": "The name of the agent"
    },
    "role": {
      "type": "string",
      "enum": [
        "agent",
        "administrator"
      ],
      "description": "The role of the agent"
    },
    "thumbnail": {
      "type": "string",
      "description": "The thumbnail of the agent"
    },
    "custom_role_id": {
      "type": [
        "integer",
        "null"
      ],
      "description": "The custom role id of the agent"
    }
  }
}
```

### #/components/schemas/agent_update_payload

```json
{
  "type": "object",
  "required": [
    "role"
  ],
  "properties": {
    "role": {
      "type": "string",
      "enum": [
        "agent",
        "administrator"
      ],
      "description": "Whether its administrator or agent",
      "example": "agent"
    },
    "availability": {
      "type": "string",
      "enum": [
        "online",
        "busy",
        "offline"
      ],
      "description": "The configured availability of the agent.",
      "example": "online"
    },
    "auto_offline": {
      "type": "boolean",
      "description": "Whether the agent is automatically marked offline when they are away.",
      "example": true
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
