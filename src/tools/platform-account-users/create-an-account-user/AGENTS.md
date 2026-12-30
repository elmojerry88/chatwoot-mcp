# AGENTS.md — Create an Account User

## Contrato

- Método e caminho: `POST /platform/api/v1/accounts/{account_id}/account_users`
- Operation ID: `create-an-account-user`
- Família: platform
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Create an Account User
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_platform_create_an_account_user`
- Destino: `src/tools/platform-account-users/create-an-account-user/index.ts`
- Segurança especificada: platformAppBearerAuth OU platformAppApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |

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
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/account_user_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "type": "object",
  "properties": {
    "account_id": {
      "type": "integer",
      "description": "The ID of the account"
    },
    "user_id": {
      "type": "integer",
      "description": "The ID of the user"
    },
    "role": {
      "type": "string",
      "description": "whether user is an administrator or agent"
    }
  }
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

### #/components/schemas/account_user_create_update_payload

```json
{
  "type": "object",
  "required": [
    "user_id",
    "role"
  ],
  "properties": {
    "user_id": {
      "type": "integer",
      "description": "The ID of the user",
      "example": 1
    },
    "role": {
      "type": "string",
      "description": "whether user is an administrator or agent",
      "example": "administrator"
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
