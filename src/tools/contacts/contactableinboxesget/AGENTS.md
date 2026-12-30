# AGENTS.md — Get Contactable Inboxes

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}/contacts/{id}/contactable_inboxes`
- Operation ID: `contactableInboxesGet`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Get Contactable Inboxes
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_get_contactable_inboxes`
- Destino: `src/tools/contacts/contactableinboxesget/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| path | id | sim | number | ID of the contact |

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
    "name": "id",
    "in": "path",
    "schema": {
      "type": "number"
    },
    "description": "ID of the contact",
    "required": true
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
  "$ref": "#/components/schemas/contactable_inboxes_response"
}
```

### 401 — Authentication error

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 422 — Incorrect payload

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

### #/components/schemas/contact_inbox

```json
{
  "type": "object",
  "properties": {
    "source_id": {
      "type": "string",
      "description": "Source identifier for the contact inbox"
    },
    "inbox": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "description": "ID of the inbox"
        },
        "avatar_url": {
          "type": "string",
          "description": "URL for the inbox avatar"
        },
        "channel_id": {
          "type": "integer",
          "description": "ID of the channel"
        },
        "name": {
          "type": "string",
          "description": "Name of the inbox"
        },
        "channel_type": {
          "type": "string",
          "description": "Type of channel"
        },
        "provider": {
          "type": [
            "string",
            "null"
          ],
          "description": "Provider of the inbox"
        }
      }
    }
  }
}
```

### #/components/schemas/contactable_inboxes_response

```json
{
  "type": "object",
  "properties": {
    "payload": {
      "type": "array",
      "items": {
        "$ref": "#/components/schemas/contact_inbox"
      },
      "description": "List of contactable inboxes for the contact"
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
