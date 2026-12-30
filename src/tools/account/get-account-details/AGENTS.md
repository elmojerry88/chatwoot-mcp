# AGENTS.md — Get account details

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}`
- Operation ID: `get-account-details`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Get account details
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: ausente do Swagger local — reconciliar primeiro
- Ferramenta proposta: `chatwoot_get_account_details`
- Destino: `src/tools/account/get-account-details/index.ts`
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

Sem request body declarado.

## Respostas HTTP

### 200 — Success

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/account_show_response"
}
```

### 401 — Unauthorized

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

### #/components/schemas/account_show_response

```json
{
  "allOf": [
    {
      "$ref": "#/components/schemas/account_detail"
    },
    {
      "type": "object",
      "properties": {
        "latest_chatwoot_version": {
          "type": [
            "string",
            "null"
          ],
          "description": "Latest version of Chatwoot available",
          "example": "3.0.0"
        },
        "subscribed_features": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "List of subscribed enterprise features (if enterprise edition is enabled)"
        }
      }
    }
  ]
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
