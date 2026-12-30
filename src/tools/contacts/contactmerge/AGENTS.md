# AGENTS.md — Merge Contacts

## Contrato

- Método e caminho: `POST /api/v1/accounts/{account_id}/actions/contact_merge`
- Operation ID: `contactMerge`
- Família: application
- Versão HTTP: V1, conforme a rota oficial
- Responsabilidade: Merge Contacts
- Fonte: [Swagger oficial do Chatwoot v4.21.0](https://github.com/chatwoot/chatwoot/blob/v4.21.0/swagger/swagger.json) e [documentação da família](https://developers.chatwoot.com/api-reference/introduction). Fonte estrutural MIT, atribuição a Chatwoot e contribuidores.
- Estado MCP: pendente
- Ferramenta proposta: `chatwoot_merge_contacts`
- Destino: `src/tools/contacts/contactmerge/index.ts`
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

Obrigatório: sim

### application/json

```json
{
  "type": "object",
  "required": [
    "base_contact_id",
    "mergee_contact_id"
  ],
  "properties": {
    "base_contact_id": {
      "type": "integer",
      "description": "ID of the contact that will remain after the merge and receive all data",
      "example": 1
    },
    "mergee_contact_id": {
      "type": "integer",
      "description": "ID of the contact that will be merged into the base contact and deleted",
      "example": 2
    }
  }
}
```

## Respostas HTTP

### 200 — Contacts merged successfully

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/contact_base"
}
```

### 400 — Bad request - invalid contact IDs or contacts cannot be merged

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 401 — Unauthorized

Formato: `application/json`

```json
{
  "$ref": "#/components/schemas/bad_request_error"
}
```

### 404 — One or both contacts not found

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

### #/components/schemas/contact

```json
{
  "type": "object",
  "properties": {
    "payload": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "additional_attributes": {
            "type": "object",
            "description": "The object containing additional attributes related to the contact"
          },
          "availability_status": {
            "type": "string",
            "description": "The availability status of the contact"
          },
          "email": {
            "type": "string",
            "description": "The email address of the contact"
          },
          "id": {
            "type": "integer",
            "description": "The ID of the contact"
          },
          "name": {
            "type": "string",
            "description": "The name of the contact"
          },
          "phone_number": {
            "type": "string",
            "description": "The phone number of the contact"
          },
          "blocked": {
            "type": "boolean",
            "description": "Whether the contact is blocked"
          },
          "identifier": {
            "type": "string",
            "description": "The identifier of the contact"
          },
          "thumbnail": {
            "type": "string",
            "description": "The thumbnail of the contact"
          },
          "custom_attributes": {
            "type": "object",
            "description": "The custom attributes of the contact",
            "example": {
              "attribute_key": "attribute_value",
              "signed_up_at": "dd/mm/yyyy"
            }
          },
          "last_activity_at": {
            "type": "integer",
            "description": "The last activity at of the contact"
          },
          "created_at": {
            "type": "integer",
            "description": "The created at of the contact"
          },
          "contact_inboxes": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/contact_inboxes"
            }
          }
        }
      }
    }
  }
}
```

### #/components/schemas/contact_base

```json
{
  "allOf": [
    {
      "$ref": "#/components/schemas/generic_id"
    },
    {
      "$ref": "#/components/schemas/contact"
    }
  ]
}
```

### #/components/schemas/contact_inboxes

```json
{
  "type": "object",
  "properties": {
    "source_id": {
      "type": "string",
      "description": "Contact Inbox Source Id"
    },
    "inbox": {
      "$ref": "#/components/schemas/inbox_contact"
    }
  }
}
```

### #/components/schemas/generic_id

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number"
    }
  }
}
```

### #/components/schemas/inbox_contact

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "number",
      "description": "ID of the inbox"
    },
    "avatar_url": {
      "type": "string",
      "description": "The avatar image of the inbox"
    },
    "channel_id": {
      "type": "number",
      "description": "The ID of the channel"
    },
    "name": {
      "type": "string",
      "description": "The name of the inbox"
    },
    "channel_type": {
      "type": "string",
      "description": "The type of the inbox"
    },
    "provider": {
      "type": "string",
      "description": "The provider of the inbox"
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
