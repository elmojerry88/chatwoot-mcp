# AGENTS.md — Update account

## Contrato

- Método e caminho: `PATCH /api/v1/accounts/{account_id}`
- Operation ID: `update-account`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Update account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: implementado e testado por mock; suporta JSON e application/x-www-form-urlencoded
- Ferramenta proposta: `chatwoot_update_account`
- Destino: `src/tools/account/update-account/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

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

No MCP, `body_format` pode ser `json` (default compatível) ou `form_urlencoded`. A opção seleciona o media type documentado e preserva os mesmos campos do payload.

Obrigatório: sim

### application/json

```json
{
  "$ref": "#/components/schemas/account_update_payload"
}
```
### application/x-www-form-urlencoded

```json
{
  "$ref": "#/components/schemas/account_update_payload"
}
```

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/account_detail"
}
```

### 401 — Unauthorized (requires administrator role)

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — Account not found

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
  "$ref": "#/components/schemas/bad_request_error"
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/account_detail

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "Account ID"
    },
    "name": {
      "type": "string",
      "description": "Name of the account"
    },
    "locale": {
      "type": "string",
      "description": "The locale of the account"
    },
    "domain": {
      "type": "string",
      "description": "The domain of the account"
    },
    "support_email": {
      "type": "string",
      "description": "The support email of the account"
    },
    "status": {
      "type": "string",
      "description": "The status of the account"
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "The creation date of the account"
    },
    "cache_keys": {
      "type": "object",
      "description": "Cache keys for the account"
    },
    "features": {
      "type": "object",
      "description": "Enabled features for the account"
    },
    "settings": {
      "type": "object",
      "description": "Account settings",
      "properties": {
        "auto_resolve_after": {
          "type": "number",
          "description": "Auto resolve conversations after specified minutes"
        },
        "auto_resolve_message": {
          "type": "string",
          "description": "Message to send when auto resolving"
        },
        "auto_resolve_ignore_waiting": {
          "type": "boolean",
          "description": "Whether to ignore waiting conversations for auto resolve"
        }
      }
    },
    "custom_attributes": {
      "type": "object",
      "description": "Custom attributes of the account",
      "properties": {
        "plan_name": {
          "type": [
            "string",
            "null"
          ],
          "description": "Subscription plan name"
        },
        "subscribed_quantity": {
          "type": [
            "number",
            "null"
          ],
          "description": "Subscribed quantity"
        },
        "subscription_status": {
          "type": [
            "string",
            "null"
          ],
          "description": "Subscription status"
        },
        "subscription_ends_on": {
          "type": [
            "string",
            "null"
          ],
          "format": "date",
          "description": "Subscription end date"
        },
        "industry": {
          "type": "string",
          "description": "Industry type"
        },
        "company_size": {
          "type": "string",
          "description": "Company size"
        },
        "timezone": {
          "type": "string",
          "description": "Account timezone"
        },
        "logo": {
          "type": "string",
          "description": "Account logo URL"
        },
        "onboarding_step": {
          "type": "string",
          "description": "Current onboarding step"
        },
        "marked_for_deletion_at": {
          "type": "string",
          "format": "date-time",
          "description": "When account was marked for deletion"
        },
        "marked_for_deletion_reason": {
          "type": "string",
          "description": "Reason for account deletion"
        }
      }
    }
  }
}
```

### #/components/schemas/account_update_payload

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Name of the account",
      "example": "My Account"
    },
    "locale": {
      "type": "string",
      "description": "The locale of the account",
      "example": "en"
    },
    "domain": {
      "type": "string",
      "description": "The domain of the account",
      "example": "example.com"
    },
    "support_email": {
      "type": "string",
      "description": "The support email of the account",
      "example": "support@example.com"
    },
    "auto_resolve_after": {
      "type": [
        "integer",
        "null"
      ],
      "minimum": 10,
      "maximum": 1439856,
      "description": "Auto resolve conversations after specified minutes",
      "example": 1440
    },
    "auto_resolve_message": {
      "type": [
        "string",
        "null"
      ],
      "description": "Message to send when auto resolving",
      "example": "This conversation has been automatically resolved due to inactivity"
    },
    "auto_resolve_ignore_waiting": {
      "type": [
        "boolean",
        "null"
      ],
      "description": "Whether to ignore waiting conversations for auto resolve",
      "example": false
    },
    "industry": {
      "type": "string",
      "description": "Industry type",
      "example": "Technology"
    },
    "company_size": {
      "type": "string",
      "description": "Company size",
      "example": "50-100"
    },
    "timezone": {
      "type": "string",
      "description": "Account timezone",
      "example": "UTC"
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
