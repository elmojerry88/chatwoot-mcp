# AGENTS.md — Update a team

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/teams/{team_id}`
- Operation ID: `update-a-team`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update a team
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_update_a_team`
- Destino: `src/tools/teams/update-a-team/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | team_id | sim | integer | The ID of the team to be updated |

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
    "name": "team_id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The ID of the team to be updated"
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/team_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/team"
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

### #/components/schemas/team

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "The ID of the team"
    },
    "name": {
      "type": "string",
      "description": "The name of the team"
    },
    "description": {
      "type": [
        "string",
        "null"
      ],
      "description": "The description about the team"
    },
    "allow_auto_assign": {
      "type": "boolean",
      "description": "If this setting is turned on, the system would automatically assign the conversation to an agent in the team while assigning the conversation to a team"
    },
    "icon": {
      "type": "string",
      "description": "An emoji or icon shown next to the team"
    },
    "icon_color": {
      "type": "string",
      "description": "The color used for the team icon"
    },
    "account_id": {
      "type": "number",
      "description": "The ID of the account with the team is a part of"
    },
    "is_member": {
      "type": "boolean",
      "description": "This field shows whether the current user is a part of the team"
    }
  }
}
```

### #/components/schemas/team_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "The name of the team",
      "example": "Support Team"
    },
    "description": {
      "type": "string",
      "description": "The description of the team",
      "example": "This is a team of support agents"
    },
    "allow_auto_assign": {
      "type": "boolean",
      "description": "If this setting is turned on, the system would automatically assign the conversation to an agent in the team while assigning the conversation to a team",
      "example": true
    },
    "icon": {
      "type": "string",
      "description": "An emoji or icon shown next to the team",
      "example": "🚀"
    },
    "icon_color": {
      "type": "string",
      "description": "The color used for the team icon",
      "example": "#6C5CE7"
    }
  }
}
```

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
