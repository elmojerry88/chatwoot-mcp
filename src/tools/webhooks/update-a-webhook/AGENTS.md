# AGENTS.md — Update a webhook object

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}/webhooks/{webhook_id}`
- Operation ID: `update-a-webhook`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update a webhook object
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_update_a_webhook`
- Destino: `src/tools/webhooks/update-a-webhook/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | webhook_id | sim | integer | The numeric ID of the webhook |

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
    "name": "webhook_id",
    "schema": {
      "type": "integer"
    },
    "required": true,
    "description": "The numeric ID of the webhook"
  }
]
```

## Corpo do pedido

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/webhook_create_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/webhook"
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

### #/components/schemas/webhook

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "The ID of the webhook"
    },
    "url": {
      "type": "string",
      "description": "The url to which the events will be send"
    },
    "name": {
      "type": "string",
      "description": "The name of the webhook"
    },
    "subscriptions": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "conversation_created",
          "conversation_status_changed",
          "conversation_updated",
          "contact_created",
          "contact_updated",
          "message_created",
          "message_updated",
          "webwidget_triggered",
          "conversation_typing_on",
          "conversation_typing_off",
          "article_created",
          "article_updated",
          "article_deleted"
        ]
      },
      "description": "The list of subscribed events"
    },
    "secret": {
      "type": "string",
      "nullable": true,
      "description": "Secret used to sign webhook requests. Signed webhook deliveries include `X-Chatwoot-Timestamp` and `X-Chatwoot-Signature`; the signature is `sha256=` followed by the HMAC-SHA256 of `{timestamp}.{raw_request_body}` using this secret. Deliveries also include `X-Chatwoot-Delivery` when a delivery id is available."
    },
    "account_id": {
      "type": "number",
      "description": "The id of the account which the webhook object belongs to"
    }
  }
}
```

### #/components/schemas/webhook_create_update_payload

```json
{
  "type": "object",
  "properties": {
    "url": {
      "type": "string",
      "description": "The url where the events should be sent",
      "example": "https://example.com/webhook"
    },
    "name": {
      "type": "string",
      "description": "The name of the webhook"
    },
    "subscriptions": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "conversation_created",
          "conversation_status_changed",
          "conversation_updated",
          "message_created",
          "message_updated",
          "contact_created",
          "contact_updated",
          "webwidget_triggered",
          "conversation_typing_on",
          "conversation_typing_off",
          "article_created",
          "article_updated",
          "article_deleted"
        ]
      },
      "description": "The events you want to subscribe to.",
      "example": [
        "conversation_created",
        "conversation_status_changed"
      ]
    }
  }
}
```

## Critérios de implementação e testes futuros

- Confirmar esse método/caminho e todos os inputs do contrato, não duplicar outra ferramenta; resolver divergência de Swagger antes de programar.
- Validar Zod e identidade/permissão correta; usar mocks separados de operações reais; testar sucesso e respostas de erro documentadas, corpo ausente/204/paginação quando aplicável.
- O coordenador integra o registo em src/index.ts e revê as anotações readOnly/destructive/idempotent/openWorld sem inferências inseguras.
- Este guia é documentação; ainda não prova funcionamento em instância real.
