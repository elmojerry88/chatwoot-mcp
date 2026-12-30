# AGENTS.md — Get User Access Token

## Contrato

- Método e caminho: `POST /platform/api/v1/users/{id}/token`
- Operation ID: `post-user-token`
- Família: platform
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Get User Access Token
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_platform_post_user_token`
- Destino: `src/tools/platform-users/post-user-token/index.ts`
- Segurança especificada: platformAppBearerAuth OU platformAppApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | id | sim | integer | The numeric ID of the user on the platform |

Esquemas integrais dos parâmetros:
```json
[
  {
    "in": "path",
    "name": "id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The numeric ID of the user on the platform"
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
  "type": "object",
  "properties": {
    "access_token": {
      "type": "string",
      "description": "Access token of the user"
    },
    "expiry": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Expiry timestamp"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "description": "User ID"
        },
        "name": {
          "type": "string",
          "description": "User's full name"
        },
        "display_name": {
          "type": "string",
          "description": "User's display name"
        },
        "email": {
          "type": "string",
          "description": "User's email address"
        },
        "pubsub_token": {
          "type": "string",
          "description": "User's pubsub token"
        }
      }
    }
  }
}
```

### 401 — Unauthorized

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

### 404 — The given user does not exist

Sem formato/corpo de resposta declarado na especificação. Não presumir campos; validar em ambiente de testes.

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
