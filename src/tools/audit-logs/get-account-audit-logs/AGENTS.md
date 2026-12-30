# AGENTS.md — List Audit Logs in Account

## Contrato

- Método e caminho: `GET /api/v1/accounts/{account_id}/audit_logs`
- Operation ID: `get-account-audit-logs`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: List Audit Logs in Account
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_get_account_audit_logs`
- Destino: `src/tools/audit-logs/get-account-audit-logs/index.ts`
- Segurança especificada: userBearerAuth OU userApiKey

Cabeçalhos conforme as alternativas declaradas acima: userBearerAuth, agentBotBearerAuth e platformAppBearerAuth usam Authorization: Bearer <token>, cada um com credencial própria; userApiKey, agentBotApiKey e platformAppApiKey usam api_access_token. Bearer está documentado desde v4.19.0. Não substituir credencial de um âmbito pela de outro. A Client API usa inbox_identifier e contact_identifier quando declarados no caminho. Não incluir credenciais nos argumentos MCP.

As quatro ferramentas originais não devem mudar de nome, schema público nem comportamento. Para operações novas, reutilizar `getClient`, `handleApiError`, schemas comuns e os formatos MCP existentes. Não usar token privilegiado para Client API ou Platform API; verificar autenticação e âmbito de conta/contexto. Nunca executar contra instância real durante testes.

## Parâmetros

| Local | Nome | Obrigatório | Tipo / formato / enum / default | Descrição |
| --- | --- | --- | --- | --- |
| path | account_id | sim | integer | The numeric ID of the account |
| query | page | não | integer (default 1) | Page number for pagination |
| query | q | não | string | Filter entries by the name or email of the user who performed the action |
| query | types | não | array<string> | Filter entries by the type of the audited record |
| query | since | não | integer | Only return entries created at or after this unix timestamp |
| query | until | não | integer | Only return entries created at or before this unix timestamp |
| query | sort | não | string [desc, asc] (default "desc") | Order of the entries by creation time |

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
    "name": "page",
    "in": "query",
    "description": "Page number for pagination",
    "required": false,
    "schema": {
      "type": "integer",
      "default": 1
    }
  },
  {
    "name": "q",
    "in": "query",
    "description": "Filter entries by the name or email of the user who performed the action",
    "required": false,
    "schema": {
      "type": "string"
    }
  },
  {
    "name": "types",
    "in": "query",
    "description": "Filter entries by the type of the audited record",
    "required": false,
    "schema": {
      "type": "array",
      "items": {
        "type": "string",
        "example": "Inbox"
      }
    }
  },
  {
    "name": "since",
    "in": "query",
    "description": "Only return entries created at or after this unix timestamp",
    "required": false,
    "schema": {
      "type": "integer",
      "example": 1755388800
    }
  },
  {
    "name": "until",
    "in": "query",
    "description": "Only return entries created at or before this unix timestamp",
    "required": false,
    "schema": {
      "type": "integer",
      "example": 1755993599
    }
  },
  {
    "name": "sort",
    "in": "query",
    "description": "Order of the entries by creation time",
    "required": false,
    "schema": {
      "type": "string",
      "enum": [
        "desc",
        "asc"
      ],
      "default": "desc"
    }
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
    "per_page": {
      "type": "integer",
      "description": "Number of items per page",
      "example": 25
    },
    "total_entries": {
      "type": "integer",
      "description": "Total number of audit log entries",
      "example": 150
    },
    "current_page": {
      "type": "integer",
      "description": "Current page number",
      "example": 1
    },
    "audit_logs": {
      "type": "array",
      "description": "Array of audit log entries",
      "items": {
        "$ref": "#/components/schemas/audit_log"
      }
    }
  }
}
```

### 403 — Access denied

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 422 — Feature not enabled or not available in current plan

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

## Esquemas referenciados (resolução local)

As referências abaixo mantêm os nomes OpenAPI; os campos, tipos, enumerações e obrigatoriedade constam dos esquemas. Ciclos mantêm a referência para evitar expansão infinita.

### #/components/schemas/audit_log

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Unique identifier for the audit log entry"
    },
    "auditable_id": {
      "type": "integer",
      "description": "The ID of the audited object"
    },
    "auditable_type": {
      "type": "string",
      "description": "The type of the audited object (e.g., Conversation, Contact, User)"
    },
    "auditable": {
      "type": [
        "object",
        "null"
      ],
      "description": "The audited object data. Null for message deletion entries, which are served without the message payload."
    },
    "associated_id": {
      "type": "integer",
      "description": "The ID of the associated object (typically the account ID)"
    },
    "associated_type": {
      "type": "string",
      "description": "The type of the associated object"
    },
    "user_id": {
      "type": "integer",
      "description": "The ID of the user who performed the action"
    },
    "user_type": {
      "type": "string",
      "description": "The type of user who performed the action"
    },
    "username": {
      "type": "string",
      "description": "The email/username of the user who performed the action"
    },
    "action": {
      "type": "string",
      "enum": [
        "create",
        "update",
        "destroy"
      ],
      "description": "The action performed on the object"
    },
    "audited_changes": {
      "type": "object",
      "description": "JSON object containing the changes made to the audited object"
    },
    "version": {
      "type": "integer",
      "description": "Version number of the audit log entry"
    },
    "comment": {
      "type": [
        "string",
        "null"
      ],
      "description": "Optional comment associated with the audit log entry"
    },
    "request_uuid": {
      "type": "string",
      "description": "UUID to identify the request that generated this audit log"
    },
    "created_at": {
      "type": "integer",
      "description": "Unix timestamp when the audit log entry was created"
    },
    "remote_address": {
      "type": [
        "string",
        "null"
      ],
      "description": "IP address from which the action was performed. Masked to the network portion (for example 203.0.113.x) unless the account has the audit_log_ip_address feature enabled, in which case the full address is returned."
    },
    "location": {
      "type": [
        "string",
        "null"
      ],
      "description": "City and country resolved from remote_address, present only when the account has the ip_lookup feature enabled and the address has been resolved. Omitted when the account returns full IP addresses."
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
