# AGENTS.md — Inbox details

## Contrato

- Método e caminho: `GET /public/api/v1/inboxes/{inbox_identifier}`
- Operation ID: `get-details-of-a-inbox`
- Família: client
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Inbox details
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_client_get_details_of_a_inbox`
- Destino: `src/tools/client-inbox/get-details-of-a-inbox/index.ts`
- Segurança especificada: sem esquema declarado — confirmar identidade/permissões da família; não assumir acesso anónimo

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | inbox_identifier | sim | string | The identifier obtained from API inbox channel |

Esquemas integrais dos parâmetros:
```json
[
  {
    "in": "path",
    "name": "inbox_identifier",
    "schema": {
      "type": "string"
    },
    "required": true,
    "description": "The identifier obtained from API inbox channel"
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
  "$ref": "#/components/schemas/public_inbox"
}
```

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — The given inbox does not exist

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

### #/components/schemas/public_inbox

```json
{
  "type": "object",
  "properties": {
    "identifier": {
      "type": "string",
      "description": "Inbox identifier"
    },
    "name": {
      "type": "string",
      "description": "Name of the inbox"
    },
    "timezone": {
      "type": "string",
      "description": "The timezone defined on the inbox"
    },
    "working_hours": {
      "type": "array",
      "description": "The working hours defined on the inbox",
      "items": {
        "type": "object",
        "properties": {
          "day_of_week": {
            "type": "integer",
            "description": "Day of the week as a number. Sunday -> 0, Saturday -> 6"
          },
          "open_all_day": {
            "type": "boolean",
            "description": "Whether or not the business is open the whole day"
          },
          "closed_all_day": {
            "type": "boolean",
            "description": "Whether or not the business is closed the whole day"
          },
          "open_hour": {
            "type": "integer",
            "description": "Opening hour. Can be null if closed all day"
          },
          "open_minutes": {
            "type": "integer",
            "description": "Opening minute. Can be null if closed all day"
          },
          "close_hour": {
            "type": "integer",
            "description": "Closing hour. Can be null if closed all day"
          },
          "close_minutes": {
            "type": "integer",
            "description": "Closing minute. Can be null if closed all day"
          }
        }
      }
    },
    "working_hours_enabled": {
      "type": "boolean",
      "description": "Whether of not the working hours are enabled on the inbox"
    },
    "csat_survey_enabled": {
      "type": "boolean",
      "description": "Whether of not the Customer Satisfaction survey is enabled on the inbox"
    },
    "greeting_enabled": {
      "type": "boolean",
      "description": "Whether of not the Greeting Message is enabled on the inbox"
    },
    "identity_validation_enabled": {
      "type": "boolean",
      "description": "Whether of not the User Identity Validation is enforced on the inbox"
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
